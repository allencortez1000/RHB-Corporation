// The skip link, the header with the menu and the "Book a site visit" button, and the phone menu (the drawer).
import { useEffect, useRef, useState } from 'react';
import { ALL_PROJECTS, F, NAV } from '../data/facts.js';
import { MODELS } from '../data/models.js';
import { cx, useLinks } from '../lib/links.jsx';
import { Icon, Img } from './ui.jsx';

// The two menu items with a panel: the page of the section, and each of its pages. [path, name, line under it, thumbnail]
// The thumbnails (nav-<slug>.jpg, 192 x 144) are cut from the picture each has in the carousel or on its page. The
// upcoming projects, whose only picture is a plan in fine lines, show the ridge of the hills in its place.
const PANELS = {
  projects: { sr: 'Show the subdivisions', all: 'The subdivisions, side by side', list: ALL_PROJECTS.map(x => ['projects/' + x.slug, x.name, x.status === 'soon' ? `Upcoming 2027 · ${x.town}, ${x.province}` : x.where, x.status === 'soon' ? null : `nav-${x.slug}.jpg`]) },
  'house-models': { sr: 'Show the house models', all: 'Six models, side by side', list: MODELS.map(m => ['house-models/' + m.slug, m.name, `${m.floor} sqm, ${m.bedrooms} bedrooms, ${m.baths} ${m.baths > 1 ? 'baths' : 'bath'}`, `nav-${m.slug}.jpg`]) },
};

function Dropdown({ slug, label, href, current, here }) {
  const panel = PANELS[slug];
  const id = 'dd-' + slug;
  const { page } = useLinks();
  const ref = useRef(null);
  const btnRef = useRef(null);
  const [mounted, setMounted] = useState(false);   // the arrow button exists only once the script runs
  const [open, setOpen] = useState(false);
  const [shut, setShut] = useState(false);          // keeps hover and focus from reopening it right after closing

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => {
    const el = ref.current;
    const close = () => { setOpen(false); setShut(true); };
    const onDoc = e => { if (!el.contains(e.target)) { setOpen(false); } };
    const onScroll = () => { if (el.matches(':hover') || el.contains(document.activeElement) || el.classList.contains('is-open')) close(); };
    document.addEventListener('click', onDoc);
    addEventListener('scroll', onScroll, { passive: true });
    return () => { document.removeEventListener('click', onDoc); removeEventListener('scroll', onScroll); };
  }, []);

  return (
    <li ref={ref} className={cx('nav__item dd', 'dd--' + slug, open && 'is-open', shut && 'is-shut')}
      onMouseEnter={() => setShut(false)}
      onMouseLeave={() => { if (!ref.current.contains(document.activeElement)) setOpen(false); }}
      onFocus={e => { if (!ref.current.contains(e.relatedTarget)) setShut(false); }}
      onBlur={e => { if (!ref.current.contains(e.relatedTarget)) { setOpen(false); setShut(false); } }}
      onKeyDown={e => { if (e.key === 'Escape') { setOpen(false); setShut(true); (btnRef.current || ref.current.querySelector('a')).focus(); } }}>
      <a className={cx('nav__link', current && 'is-current')} href={href} aria-current={here(slug)}>{label}</a>
      {mounted && (
        <button ref={btnRef} type="button" className="dd__btn" aria-expanded={open} aria-controls={id}
          onClick={() => { setShut(open); setOpen(!open); }}>
          <span className="sr-only">{panel.sr}</span><Icon.chev />
        </button>
      )}
      {/* white throughout (the owner's word, 18 December 2026): the pages two to a row, each with its thumbnail, rising
          in one after another as the panel opens (--i), then the section's page under a line */}
      <div className="dd__panel" id={id}>
        <ul className="dd__list">
          {panel.list.map(([to, name, line, thumb], i) => (
            <li key={to} style={{ '--i': i }}>
              <a href={page(to)} aria-current={here(to)}>
                <span className={cx('dd__thumb', !thumb && 'dd__thumb--none')}>{thumb ? <Img file={thumb} alt="" sizes="96px" /> : <Icon.ridge />}</span>
                <span className="dd__txt"><strong>{name}</strong><span>{line}</span></span>
              </a>
            </li>
          ))}
        </ul>
        <a className="dd__all" href={href}><span><strong>All {label.toLowerCase()}</strong><span>{panel.all}</span></span><Icon.arrow /></a>
      </div>
    </li>
  );
}

export default function Header({ p }) {
  const { page, visitUrl } = useLinks();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const headerRef = useRef(null);
  const drawerRef = useRef(null);
  const menuBtn = useRef(null);
  const closeBtn = useRef(null);
  const openRef = useRef(false);
  openRef.current = open;

  const here = slug => (p.path === `${slug}/index.html` || (slug === '' && p.path === 'index.html') ? 'page' : undefined);
  const on = slug => p.section === slug || (slug === 'contact' && p.path.startsWith('contact'));

  // A thin line once the page has scrolled. Hidden while scrolling down past 160 px, back on the way up.
  useEffect(() => {
    let last = scrollY, ticking = false;
    const update = () => {
      ticking = false;
      const y = scrollY;
      setScrolled(y > 4);
      const focusInside = headerRef.current && headerRef.current.contains(document.activeElement);
      if (y > 160 && y > last + 2 && !focusInside && !openRef.current) setHidden(true);
      else if (y < last - 2 || y <= 160) setHidden(false);
      last = y;
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => removeEventListener('scroll', onScroll);
  }, []);

  // The phone menu: the page behind cannot scroll, focus stays inside, Escape closes it.
  useEffect(() => {
    document.documentElement.classList.toggle('drawer-open', open);
    if (open) requestAnimationFrame(() => closeBtn.current && closeBtn.current.focus());
    const wide = matchMedia('(min-width: 960px)');
    const onWide = e => { if (e.matches) setOpen(false); };
    wide.addEventListener('change', onWide);
    return () => wide.removeEventListener('change', onWide);
  }, [open]);

  const closeDrawer = (refocus = true) => { setOpen(false); if (refocus) requestAnimationFrame(() => menuBtn.current && menuBtn.current.focus()); };
  const onDrawerKey = e => {
    if (e.key === 'Escape') { e.preventDefault(); closeDrawer(); return; }
    if (e.key !== 'Tab') return;
    const f = [...drawerRef.current.querySelectorAll('a[href], button')];
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  const drawerLink = (slug, label) => (
    <li><a className={cx('drawer__link', on(slug) && 'is-current')} href={page(slug)} aria-current={here(slug)}>{label}</a></li>
  );

  return (
    <>
      <a className="skip" href="#main">Skip to the content</a>
      <header ref={headerRef} className={cx('site-header', scrolled && 'is-scrolled', hidden && 'is-hidden')} onFocus={() => setHidden(false)}>
        <div className="container site-header__in">
          <a className="brand" href={page('')}><Img file="logo-rabino-cutout.png" alt={`${F.name}, home`} eager /></a>
          {/* the menu and the button together, so the dropdowns open under both, from the menu's start to the button's end */}
          <div className="site-header__menu">
          <nav className="nav" aria-label="Main">
            <ul className="nav__list">
              {NAV.map(([slug, label]) => PANELS[slug]
                ? <Dropdown key={slug} slug={slug} label={label} href={page(slug)} current={on(slug)} here={here} />
                : <li key={slug} className="nav__item"><a className={cx('nav__link', on(slug) && 'is-current')} href={page(slug)} aria-current={here(slug)}>{label}</a></li>)}
            </ul>
          </nav>
          <a className="btn btn--sm nav__cta" href={visitUrl()}><span>Book a site visit</span><Icon.arrow /></a>
          </div>
          <button ref={menuBtn} className="menu-btn" type="button" aria-expanded={open} aria-controls="drawer" onClick={() => setOpen(true)}>
            <Icon.menu /><span>Menu</span>
          </button>
        </div>
      </header>
      <div ref={drawerRef} className={cx('drawer on-dark', open && 'is-open')} id="drawer" role="dialog" aria-modal="true" aria-label="Menu"
        onKeyDown={onDrawerKey} onClick={e => { if (e.target.closest('a[href]')) closeDrawer(false); }}>
        <div className="drawer__top container">
          <span className="drawer__title">Menu</span>
          <button ref={closeBtn} className="drawer__close" type="button" onClick={() => closeDrawer()}><Icon.close /><span>Close</span></button>
        </div>
        <nav className="drawer__body container" aria-label="Menu">
          <ul className="drawer__list">
            {drawerLink('', 'Home')}
            {drawerLink('projects', 'Projects')}
            <li>
              <ul className="drawer__sub">
                {ALL_PROJECTS.map(x => <li key={x.slug}><a href={page('projects/' + x.slug)} aria-current={here('projects/' + x.slug)}>{x.name}</a></li>)}
              </ul>
            </li>
            {drawerLink('house-models', 'House Models')}
            <li>
              <ul className="drawer__sub">
                {MODELS.map(m => <li key={m.slug}><a href={page('house-models/' + m.slug)} aria-current={here('house-models/' + m.slug)}>{m.name}</a></li>)}
              </ul>
            </li>
            {drawerLink('how-to-buy', 'How to Buy')}
            {drawerLink('about', 'About')}
            {drawerLink('contact', 'Contact')}
          </ul>
        </nav>
        <div className="drawer__foot container">
          <a className="btn btn--light" href={F.messenger} rel="noopener"><span>Messenger</span><Icon.chat /></a>
          <a className="btn" href={`tel:${F.tel}`}><span>Call {F.phone}</span><Icon.phone /></a>
        </div>
      </div>
    </>
  );
}
