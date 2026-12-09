# Makes public/assets/img/logo-rabino-cutout.png: the same logo crop as logo-rabino.png (see make-images.ps1), at twice the
# size, with its white ground made see-through. Used only by the logo entrance, which shows the logo on a tinted stage.
# Nothing is redrawn: every pixel comes from the Facebook JPG; white is turned into transparency ("colour to alpha").
#   powershell -File _build\make-logo-cutout.ps1
param([string]$Root = (Split-Path -Parent $PSScriptRoot))
Add-Type -AssemblyName System.Drawing
Add-Type -ReferencedAssemblies System.Drawing -TypeDefinition @'
using System; using System.Drawing; using System.Drawing.Imaging; using System.Runtime.InteropServices;
public static class Cutout {
  // the logo's colours, as measured from this JPG (design-prd.md §4): navy, red, roof green, leaf lime
  static readonly int[] Pal = { 0x0B, 0x01, 0x5A,  0xDF, 0x37, 0x1D,  0x7A, 0xC6, 0x04,  0x92, 0xEE, 0x04 };
  static int Clamp(double v) { return v < 0 ? 0 : v > 255 ? 255 : (int)Math.Round(v); }
  // white -> transparent, keeping each pixel's colour as if it had been painted on white
  public static void WhiteToAlpha(Bitmap b) {
    var r = new Rectangle(0, 0, b.Width, b.Height);
    var d = b.LockBits(r, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
    var px = new byte[d.Stride * b.Height];
    Marshal.Copy(d.Scan0, px, 0, px.Length);
    for (int i = 0; i < px.Length; i += 4) {
      int bl = px[i], g = px[i + 1], rd = px[i + 2];
      int m = Math.Max(255 - rd, Math.Max(255 - g, 255 - bl));
      if (m <= 8) { px[i] = px[i + 1] = px[i + 2] = 255; px[i + 3] = 0; continue; }   // near-white, incl. JPEG noise
      // Each pixel is a logo colour laid over white at some strength. Find the logo colour whose line from white passes
      // closest to the pixel: that colour, at that strength, is the pixel. Solid areas come out in the exact colour and
      // fully opaque (JPEG speckle and all), edges keep their softness, and the PNG stays small.
      int wr = 255 - rd, wg = 255 - g, wb = 255 - bl, bk = -1; double bestRes = 45 * 45, bestA = 0;
      for (int k = 0; k < Pal.Length; k += 3) {
        int vr = 255 - Pal[k], vg = 255 - Pal[k + 1], vb = 255 - Pal[k + 2];
        double a = (wr * vr + wg * vg + wb * vb) / (double)(vr * vr + vg * vg + vb * vb);
        if (a < 0) a = 0; if (a > 1) a = 1;
        double er = wr - a * vr, eg = wg - a * vg, eb = wb - a * vb, res = er * er + eg * eg + eb * eb;
        if (res < bestRes) { bestRes = res; bk = k; bestA = a; }
      }
      if (bk >= 0) {
        int A = bestA >= .9 ? 255 : (int)Math.Round(bestA * 16) * 16;   // solid stays solid; soft edges in 16 steps
        px[i + 2] = (byte)Pal[bk]; px[i + 1] = (byte)Pal[bk + 1]; px[i] = (byte)Pal[bk + 2]; px[i + 3] = (byte)Math.Min(255, A);
      } else {                                                           // anything else: plain colour-to-alpha
        double a = m / 255.0;
        px[i + 2] = (byte)Clamp(255 - (255 - rd) / a); px[i + 1] = (byte)Clamp(255 - (255 - g) / a); px[i] = (byte)Clamp(255 - (255 - bl) / a);
        px[i + 3] = (byte)m;
      }
    }
    Marshal.Copy(px, 0, d.Scan0, px.Length);
    b.UnlockBits(d);
  }
}
'@
$logoSrc = Get-ChildItem $Root -Filter '*_n.jpg' | Select-Object -First 1
$logo = [System.Drawing.Image]::FromFile($logoSrc.FullName)
$crop = @(95, 285, 1335, 740)                       # the same crop as logo-rabino.png
$w = 800; $h = 444
$bmp = New-Object System.Drawing.Bitmap $w, $h, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.Clear([System.Drawing.Color]::White)
$attr = New-Object System.Drawing.Imaging.ImageAttributes
$attr.SetWrapMode([System.Drawing.Drawing2D.WrapMode]::TileFlipXY)
$g.DrawImage($logo, (New-Object System.Drawing.Rectangle 0, 0, $w, $h), $crop[0], $crop[1], $crop[2], $crop[3], [System.Drawing.GraphicsUnit]::Pixel, $attr)
# as in logo-rabino.png: hide the top of "BATAAN BRANCH" that the crop catches under the wordmark (209 of 222, left of 323 of 400)
$g.FillRectangle([System.Drawing.Brushes]::White, 0, 418, 646, 26)
$g.Dispose(); $logo.Dispose()
[Cutout]::WhiteToAlpha($bmp)
$path = Join-Path $Root 'public\assets\img\logo-rabino-cutout.png'
$bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
"{0,-40} {1,4} KB" -f 'logo-rabino-cutout.png', [int]((Get-Item $path).Length / 1KB)
