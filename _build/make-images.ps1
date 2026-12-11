# Makes the web-sized images in public/assets/img (copied into site/ by every build) from the untouched originals in client-photos/.
# Run by Claude when a crop changes; the website itself never needs this script.
#   powershell -File _build\make-images.ps1
#   powershell -File _build\make-images.ps1 -Only 'hero-facade-*'    makes only the files whose names match, and skips the logo part
param([string]$Root = (Split-Path -Parent $PSScriptRoot), [string]$Only = '')
Add-Type -AssemblyName System.Drawing

# Colour and light, for a picture that needs it. None needs it now: the earlier Home picture, client-photos\office\RHB-BG.jpg (not the RHB-BG.png of 11 December),
# took @(1.15, 0.99, 0.50, 0.015, 0.10) until 10 December 2026, when it went out of use. Works on the finished size.
# lift: brightens the shadows, most near a quarter of full brightness and almost nothing in the highlights.
# gamma: midtone power, below 1 brightens. vib: vibrance, dull colours gain most and strong ones (a deep sky) almost nothing.
# warm: red up and blue down in the midtones. contrast: blend toward a gentle S-curve.
# The three channels of a pixel are scaled together, so a lifted shadow keeps its colour, and no channel is pushed into white.
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
public static class Tone {
  public static void Enhance(Bitmap b, double lift, double gamma, double vib, double warm, double contrast) {
    var d = b.LockBits(new Rectangle(0, 0, b.Width, b.Height), ImageLockMode.ReadWrite, PixelFormat.Format24bppRgb);
    var px = new byte[d.Stride * b.Height];
    Marshal.Copy(d.Scan0, px, 0, px.Length);
    var lut = new double[256];
    for (int k = 0; k < 256; k++) {
      double x = k / 255.0;
      double y = x + lift * x * (1 - x) * (1 - x) * (1 - x);
      y = Math.Pow(Math.Min(1, y), gamma);
      y += contrast * (y * y * (3 - 2 * y) - y);
      lut[k] = Math.Max(0, Math.Min(1, y));
    }
    for (int row = 0; row < b.Height; row++) for (int col = 0; col < b.Width; col++) {
      int i = row * d.Stride + col * 3;
      double B = px[i] / 255.0, G = px[i + 1] / 255.0, R = px[i + 2] / 255.0;
      double L = 0.2126 * R + 0.7152 * G + 0.0722 * B;
      double Lt = lut[(int)Math.Round(L * 255)];
      double ratio = Math.Min(2.5, (Lt + 0.004) / (L + 0.004));
      double top = Math.Max(R, Math.Max(G, B));
      if (top * ratio > 0.985) ratio = Math.Max(1, 0.985 / Math.Max(top, 1e-6));
      R *= ratio; G *= ratio; B *= ratio;
      double mx = Math.Max(R, Math.Max(G, B)), mn = Math.Min(R, Math.Min(G, B));
      double sat = mx <= 0 ? 0 : (mx - mn) / mx;
      double k2 = 1 + vib * Math.Pow(1 - sat, 1.5);
      R = Lt + (R - Lt) * k2; G = Lt + (G - Lt) * k2; B = Lt + (B - Lt) * k2;
      double w = warm * 4 * Lt * (1 - Lt);
      R += w; B -= w;
      px[i + 2] = Clip(R); px[i + 1] = Clip(G); px[i] = Clip(B);
    }
    Marshal.Copy(px, 0, d.Scan0, px.Length);
    b.UnlockBits(d);
  }
  static byte Clip(double v) {
    if (v > 0.92) v = 0.92 + 0.08 * Math.Tanh((v - 0.92) / 0.08);   // soft shoulder instead of a hard clip
    return (byte)Math.Round(Math.Max(0, v) * 255);
  }
}
'@
$src = Join-Path $Root 'client-photos'
$out = Join-Path $Root 'public\assets\img'
New-Item -ItemType Directory -Force $out | Out-Null

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
function Save-Jpeg($bmp, [string]$path, [int]$quality) {
  $p = New-Object System.Drawing.Imaging.EncoderParameters 1
  $p.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), ([long]$quality)
  $bmp.Save($path, $jpegCodec, $p)
}
function New-Canvas([int]$w, [int]$h) {
  $b = New-Object System.Drawing.Bitmap $w, $h, ([System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
  $g = [System.Drawing.Graphics]::FromImage($b)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  return @($b, $g)
}
# Draw a crop of $img (x,y,w,h) scaled into the destination rectangle, without edge bleed.
function Draw-Crop($g, $img, [int[]]$crop, [int]$dx, [int]$dy, [int]$dw, [int]$dh) {
  $attr = New-Object System.Drawing.Imaging.ImageAttributes
  $attr.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
  $dest = New-Object System.Drawing.Rectangle $dx, $dy, $dw, $dh
  $g.DrawImage($img, $dest, $crop[0], $crop[1], $crop[2], $crop[3], [System.Drawing.GraphicsUnit]::Pixel, $attr)
  $attr.Dispose()
}
# $crop = @(x, y, w, h) in source pixels, or $null for the whole picture. $width = output width in px.
# $cover = @(x, y, w, h, fromX, fromY) in OUTPUT pixels: covers that rectangle with a same-sized piece of the
# picture taken from (fromX, fromY). Used once, to hide old contact details printed in the corner of a site plan.
# $tone = @(lift, gamma, vib, warm, contrast) for [Tone]::Enhance above, or $null to leave the colour as it is.
function Make([string]$from, $crop, [int]$width, [string]$name, [int]$quality = 80, $cover = $null, $tone = $null) {
  if ($Only -and $name -notlike $Only) { return }
  $img = [System.Drawing.Image]::FromFile((Join-Path $src $from))
  if (-not $crop) { $crop = @(0, 0, $img.Width, $img.Height) }
  if ($width -gt $crop[2]) { $width = $crop[2] }          # never upscale
  $height = [int][math]::Round($width * $crop[3] / $crop[2])
  $c = New-Canvas $width $height
  Draw-Crop $c[1] $img $crop 0 0 $width $height
  if ($cover) {
    # copy a clean strip of the same background (taken from the sample point) over the rectangle
    $patch = $c[0].Clone((New-Object System.Drawing.Rectangle $cover[4], $cover[5], $cover[2], $cover[3]), $c[0].PixelFormat)
    $c[1].DrawImageUnscaled($patch, $cover[0], $cover[1])
    $patch.Dispose()
  }
  if ($tone) { [Tone]::Enhance($c[0], $tone[0], $tone[1], $tone[2], $tone[3], $tone[4]) }
  Save-Jpeg $c[0] (Join-Path $out $name) $quality
  $c[1].Dispose(); $c[0].Dispose(); $img.Dispose()
  "{0,-40} {1,5}x{2,-5} {3,4} KB" -f $name, $width, $height, [int]((Get-Item (Join-Path $out $name)).Length / 1KB)
}

# ---- hero stills (16:10), desktop and phone sizes -------------------------------------------
Make 'real-photos\28_amica-residences-2_entrance.jpg'      @(0, 180, 2048, 1280) 1600 'hero-entrance-1600.jpg' 74
Make 'real-photos\28_amica-residences-2_entrance.jpg'      @(0, 180, 2048, 1280)  960 'hero-entrance-960.jpg'  78
Make 'real-photos\27_amica-residences-2_signage.jpg'       @(0, 0, 2048, 1280)   1600 'hero-signage-1600.jpg'  64
Make 'real-photos\27_amica-residences-2_signage.jpg'       @(0, 0, 2048, 1280)    960 'hero-signage-960.jpg'   78
Make 'real-photos\41_house_interior-living-stairs.jpg'     @(0, 128, 2048, 1280) 1600 'hero-interior-1600.jpg' 78
# the About band on Home: the sign of Amica Residences 2, from Amica-BG.png, supplied on 11 December 2026 for that band.
# Its setting (trees, a white wall) is not the one in the photograph 27_amica-residences-2_signage.jpg, so the band does not call it
# an actual photo. Whole, 16:9; its letters run from x 280 to 1522 and y 178 to 645 of 1672 x 941 (site.css, .pband--band)
Make 'amica-residences-2\Amica-BG.png'                     $null                1600 'about-sign-1600.jpg'    72
Make 'amica-residences-2\Amica-BG.png'                     $null                 960 'about-sign-960.jpg'     78
Make 'real-photos\41_house_interior-living-stairs.jpg'     @(0, 128, 2048, 1280)  960 'hero-interior-960.jpg'  80

# ---- Home hero: the front of the office building, 16:9, as supplied ---------------------------------
# Supplied on 11 December 2026 as RHB-BG.png (client-photos\office\RHB-BG.png): the front by day, under a blue sky,
# with no cars. Already bright and in colour, so no tone; the page carries no label. It replaced the evening picture of
# 9 December, "Modern Rabino Office Building Facade.png", which stays in client-photos\office.
Make 'office\RHB-BG.png'     $null 1672 'hero-facade-1672.jpg' 76
Make 'office\RHB-BG.png'     $null  960 'hero-facade-960.jpg'  80
# for screens taller than 4:5 (phones, a tablet held upright), which show only the middle of the picture: the
# middle 784 px, centred on the sign, the screen above it and the entrance (x 835), so a phone does not download the whole width
Make 'office\RHB-BG.png'     @(443, 0, 784, 941) 784 'hero-facade-phone.jpg' 76


# ---- general real photographs ----------------------------------------------------------------
Make 'real-photos\05_amica-bataan_aerial-wide_with-logo.jpg' @(0, 0, 780, 1080) 780 'bagac-land-aerial.jpg' 80

# ---- behind the footer (and the Contact heading): sits under a green tint there, so it can be compressed hard ----
Make 'real-photos\02_amica-bataan_aerial-land_with-text.jpg' @(40, 330, 1360, 850) 1360 'footer-aerial.jpg' 55

# ---- behind the facts band: palm crowns, under a green tint ----
Make 'real-photos\02_amica-bataan_aerial-land_with-text.jpg' @(40, 800, 1360, 600) 1360 'facts-palms.jpg' 46

# ---- projects ---------------------------------------------------------------------------------
Make 'real-photos\02_amica-bataan_aerial-land_with-text.jpg' @(40, 330, 1360, 850) 1360 'amica-parang-aerial.jpg' 70
Make 'renders\25_amica-bataan_entrance-gate_render.jpg'    @(30, 34, 900, 496)    900 'amica-parang-entrance-render.jpg' 84
Make 'renders\14_amica-orion_entrance_render.jpg'          @(30, 34, 900, 496)    900 'amica-orion-entrance-render.jpg' 84
Make 'flyers-and-site-plans\08_amica-bataan_site-map-update.jpg' @(30, 395, 1535, 812) 1535 'amica-parang-site-plan.jpg' 84 @(1295, 0, 240, 60, 1052, 0)
Make 'flyers-and-site-plans\15_amica-orion_site-plan.jpg'  @(15, 20, 930, 372)    930 'amica-orion-site-plan.jpg' 86
Make 'flyers-and-site-plans\03_dlandsource-ville_site-plan.jpg' @(120, 585, 1510, 665) 1510 'dlandsource-ville-site-plan.jpg' 84

# ---- Joyce house model -------------------------------------------------------------------------
Make 'flyers-and-site-plans\29_joyce-model_price-flyer.jpg' @(762, 96, 592, 980)  592 'joyce-front.jpg' 86
Make 'real-photos\41_house_interior-living-stairs.jpg'     $null 1400 'joyce-living.jpg' 80
Make 'real-photos\40_house_interior-stairs-a.jpg'          $null 1400 'joyce-hallway.jpg' 80
Make 'real-photos\42_house_interior-stairs-b.jpg'          $null 1400 'joyce-living-2.jpg' 80
# the carport side, from inside the gate (16:10): shown wide beside the heading of the Joyce page's photographs
Make 'real-photos\39_house_exterior-courtyard.jpg'         @(0, 330, 1536, 960) 1536 'joyce-courtyard-1536.jpg' 78
Make 'real-photos\39_house_exterior-courtyard.jpg'         @(0, 330, 1536, 960)  960 'joyce-courtyard-960.jpg'  78

# ---- the six house models: the developer's 3D renders from the flyers of December 2026, whole ------
# A tile crops its render with CSS (pos in src/data/models.js); the model's own page shows it whole.
Make 'model-houses\melvin_render.png'                      $null 1400 'model-melvin.jpg' 80
Make 'model-houses\melvin_render.png'                      $null  720 'model-melvin-720.jpg' 80
Make 'model-houses\joyce_render.png'                       $null 1400 'model-joyce.jpg' 80
Make 'model-houses\joyce_render.png'                       $null  720 'model-joyce-720.jpg' 80
Make 'model-houses\kasandra_render.png'                    $null 1400 'model-kasandra.jpg' 80
Make 'model-houses\kasandra_render.png'                    $null  720 'model-kasandra-720.jpg' 80
Make 'model-houses\karla_render.png'                       $null 1400 'model-karla.jpg' 80
Make 'model-houses\karla_render.png'                       $null  720 'model-karla-720.jpg' 80
Make 'model-houses\athena_render.png'                      $null 1400 'model-athena.jpg' 80
Make 'model-houses\athena_render.png'                      $null  720 'model-athena-720.jpg' 80
Make 'model-houses\hera_render.png'                        $null 1400 'model-hera.jpg' 80
Make 'model-houses\hera_render.png'                        $null  720 'model-hera-720.jpg' 80
# A still of the Melvin walkthrough video (client-photos\video\melvin_walkthrough.mp4), saved as PNG from Chrome:
# the first bedroom at 21.6 s, for the way into the walkthrough. The walkthrough's own pictures come from
# _build/make-walk-frames.mjs.
Make 'model-houses\melvin_walkthrough-21.6s.png'           $null 1600 'walk-melvin-bedroom-1600.jpg' 78
Make 'model-houses\melvin_walkthrough-21.6s.png'           $null  800 'walk-melvin-bedroom-800.jpg' 80

# ---- sample interiors (3D renders; always labelled on the page) --------------------------------
Make 'renders\30_interior_bedroom-a_render.jpg'            $null 1200 'interior-bedroom-render.jpg' 80
Make 'renders\33_interior_bedroom-wood_render.jpg'         $null 1200 'interior-bedroom-2-render.jpg' 80
Make 'renders\36_interior_dining-ceiling_render.jpg'       $null 1200 'interior-dining-render.jpg' 80
Make 'renders\38_interior_bathroom_render.jpg'             $null 1200 'interior-bathroom-render.jpg' 80

if ($Only) { return }   # the logo, favicons and sharing picture below are made only on a full run

# ---- logo: the Facebook JPG, cropped above "BATAAN BRANCH"; nothing redrawn ---------------------
$logoSrc = Get-ChildItem $Root -Filter '*_n.jpg' | Select-Object -First 1
$logo = [System.Drawing.Image]::FromFile($logoSrc.FullName)
$crop = @(95, 285, 1335, 740)                       # roofs, leaf, RABINO, HOME BUILDERS CORPORATION
$c = New-Canvas 400 222
$c[1].Clear([System.Drawing.Color]::White)
Draw-Crop $c[1] $logo $crop 0 0 400 222
# the leaf's tail runs lower than the wordmark; cover the top of "BATAAN BRANCH" that the crop would catch
$c[1].FillRectangle([System.Drawing.Brushes]::White, 0, 209, 323, 13)
$c[0].Save((Join-Path $out 'logo-rabino.png'), [System.Drawing.Imaging.ImageFormat]::Png)
$c[1].Dispose(); $c[0].Dispose()
"{0,-40} {1,4} KB" -f 'logo-rabino.png', [int]((Get-Item (Join-Path $out 'logo-rabino.png')).Length / 1KB)

# ---- favicon: the three roofs on a white square -------------------------------------------------
foreach ($size in 32, 180) {
  $c = New-Canvas $size $size
  $c[1].Clear([System.Drawing.Color]::White)
  $pad = [int]($size * 0.06)
  $w = $size - 2 * $pad; $h = [int]($w * 480 / 1020)
  Draw-Crop $c[1] $logo @(110, 290, 1020, 480) $pad ([int](($size - $h) / 2)) $w $h
  $c[0].Save((Join-Path $out "favicon-$size.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $c[1].Dispose(); $c[0].Dispose()
}
"favicon-32/180.png"

# ---- share image 1200x630: real photo, white plate with the logo, three solid bars --------------
$photo = [System.Drawing.Image]::FromFile((Join-Path $src 'real-photos\27_amica-residences-2_signage.jpg'))
$c = New-Canvas 1200 630
Draw-Crop $c[1] $photo @(0, 150, 2048, 1075) 0 0 1200 630
$c[1].FillRectangle([System.Drawing.Brushes]::White, 0, 386, 440, 244)
$logoPng = [System.Drawing.Image]::FromFile((Join-Path $out 'logo-rabino.png'))   # the cropped logo made above
Draw-Crop $c[1] $logoPng @(0, 0, 400, 222) 44 410 352 195
$logoPng.Dispose()
$navy = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(11, 1, 90))
$green = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(122, 198, 4))
$red = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(223, 55, 29))
$c[1].FillRectangle($navy, 440, 606, 254, 24)
$c[1].FillRectangle($green, 694, 606, 253, 24)
$c[1].FillRectangle($red, 947, 606, 253, 24)
Save-Jpeg $c[0] (Join-Path $out 'share-rabino.jpg') 82
$c[1].Dispose(); $c[0].Dispose(); $photo.Dispose(); $logo.Dispose()
"{0,-40} {1,4} KB" -f 'share-rabino.jpg', [int]((Get-Item (Join-Path $out 'share-rabino.jpg')).Length / 1KB)
