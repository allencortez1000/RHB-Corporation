// The Home hero: the front of the company's office, the RHBC Corporate Building in Orion (hero-facade, made by
// _build/make-images.ps1 from RHB-BG.png, the front by day under a blue sky, supplied on 11 December 2026), filling the first
// screen under the header, with the heading, a line about the company and the two main buttons in white over a
// soft black shade at its foot (.facade__foot: it wraps the words, so it always reaches above the heading). No card.
// The heading's words rise one by one as the page opens (RiseNow: CSS only, after the logo entrance if it plays); the picture
// settles from slightly enlarged. The building story follows (BuildStory.jsx).
// It carries no label: the owner had the placeholder asking whether it is a photograph or a render taken off.
// The lettering of the office's sign is never behind the words: see useSignClear.
import { useEffect, useRef } from 'react';
import { F } from '../data/facts.js';
import SIZES from '../data/img-sizes.json';
import { useLinks } from '../lib/links.jsx';
import { Btn, Icon, Img, RiseNow } from './ui.jsx';

const TITLE = 'Turning dreams into possibilities.';

// The foot of the sign is 418 / 941 of the way down the picture, which covers its box (object-fit) at 50% 35%. Where the
// heading starts higher than that (a phone held sideways, a low browser window, the shortest phones), the picture is made
// only as tall as keeps the sign 12 px above the heading, and fades out into the black under the words (.facade--short).
// Where that would put the top of the sign (345 / 941 down) under the header, as on a 320 by 568 phone, there is no room
// for it and the picture is left out: the hero is black. The CSS does the same as this for most phones held upright
// before this runs, and without JavaScript.
const TOP = 345 / 941, FOOT = 418 / 941, GAP = 12, Y = 0.35;
function useSignClear(ref) {
  useEffect(() => {
    const box = ref.current;
    if (!box) return undefined;
    const pic = box.querySelector('.facade__pic'), head = box.querySelector('.facade__h');
    const upright = window.matchMedia('(max-aspect-ratio: 4/5)');   // the <source> of the phone picture
    const fit = () => {
      pic.style.height = '';
      const [nw, nh] = SIZES[upright.matches ? 'hero-facade-phone.jpg' : 'hero-facade-1672.jpg'];
      const w = pic.clientWidth, k = w * nh / nw;   // k: the picture's height when it is as wide as its box
      const foot = p => { const dh = Math.max(p, k); return FOOT * dh - Y * (dh - p); };
      const room = head.getBoundingClientRect().top - box.getBoundingClientRect().top - GAP;
      let p = pic.clientHeight;
      if (foot(p) > room) {
        p = room / FOOT;
        if (p < k) p = (room - (FOOT - Y) * k) / Y;   // the box is wider than the picture: it is cropped top and bottom
        p = Math.max(0, Math.floor(p));
        const dh = Math.max(p, k), header = -parseFloat(getComputedStyle(box).marginTop) || 0;
        if (TOP * dh - Y * (dh - p) < header) p = 0;
        pic.style.height = p + 'px';
      }
      box.classList.toggle('facade--short', p < box.clientHeight);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    ro.observe(box.querySelector('.facade__foot'));
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [ref]);
}

export default function Facade() {
  const { asset, page, visitUrl } = useLinks();
  const phone = SIZES['hero-facade-phone.jpg'];
  const ref = useRef(null);
  useSignClear(ref);
  return (
    <section ref={ref} className="facade" aria-labelledby="facade-h">
      <div className="facade__pic">
        <picture>
          {/* a screen taller than 4:5 shows only the middle of the picture: it gets the middle only */}
          <source media="(max-aspect-ratio: 4/5)" srcSet={asset('img/hero-facade-phone.jpg')} width={phone[0]} height={phone[1]} />
          <Img file="hero-facade-1672.jpg" eager cls="facade__img"
            srcset={[['hero-facade-960.jpg', 960], ['hero-facade-1672.jpg', 1671]]}
            // the picture covers the screen: on a tall screen it is as wide as 16:9 at the screen's height
            sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
            alt="The RHBC Corporate Building in Orion, Bataan, by day: the company's office, three storeys with glass balconies and the Rabino Home Builders Corporation sign above the entrance" />
        </picture>
      </div>
      <div className="facade__foot">
        <div className="container facade__in">
          <RiseNow id="facade-h" className="facade__h" text={TITLE} />
          <p className="facade__lede">{F.name} develops subdivisions in Bagac and Orion, Bataan, and builds six house models.</p>
          <div className="cta-row facade__cta">
            <Btn to={visitUrl()}>Book a site visit</Btn>
            <Btn to={page('projects')} cls="btn--clear">View projects</Btn>
          </div>
        </div>
      </div>
      <a className="facade__next" href="#build"><span>From plan to building</span><Icon.arrow /></a>
    </section>
  );
}
