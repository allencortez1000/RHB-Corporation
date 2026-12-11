// Small shared parts: icons, pictures, buttons, placeholders, reveals and counting numbers.
import { Fragment, useEffect, useState } from 'react';
import SIZES from '../data/img-sizes.json';
import { F } from '../data/facts.js';
import { cx, useLinks } from '../lib/links.jsx';
import { useReveal, revealClass, still } from '../lib/reveal.js';

/* ---------- icons ---------- */
const Svg = ({ children, cls = '', vb = '0 0 24 24' }) => (
  <svg className={cx('i', cls)} viewBox={vb} aria-hidden="true" focusable="false">{children}</svg>
);
export const Icon = {
  arrow: () => <Svg cls="i--arrow"><path d="M3 12h16M13 5.5 19.5 12 13 18.5" fill="none" stroke="currentColor" strokeWidth="2.6" /></Svg>,
  phone: () => <Svg><path d="M6.6 2.8 9.4 6c.5.6.5 1.4 0 2L8 9.6a13 13 0 0 0 6.4 6.4L16 14.6c.6-.5 1.4-.5 2 0l3.2 2.8c.6.6.6 1.5 0 2.1l-1.6 1.7c-.8.8-2 1-3 .6C10.4 19.6 4.4 13.6 2.2 7.4c-.4-1-.2-2.2.6-3L4.5 2.8c.6-.6 1.5-.6 2.1 0Z" fill="currentColor" /></Svg>,
  chat: () => <Svg><path d="M12 2.5C6.5 2.5 2.2 6.5 2.2 11.6c0 2.9 1.4 5.4 3.6 7.1v3.8l3.5-1.9c.9.3 1.8.4 2.7.4 5.5 0 9.8-4 9.8-9.4S17.5 2.5 12 2.5Zm1 12.2-2.5-2.7-4.9 2.7 5.4-5.7 2.6 2.7 4.8-2.7-5.4 5.7Z" fill="currentColor" /></Svg>,
  menu: () => <Svg><path d="M3 6.5h18M3 12h18M3 17.5h18" fill="none" stroke="currentColor" strokeWidth="2.4" /></Svg>,
  close: () => <Svg><path d="m5 5 14 14M19 5 5 19" fill="none" stroke="currentColor" strokeWidth="2.4" /></Svg>,
  expand: () => <Svg><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" fill="none" stroke="currentColor" strokeWidth="2.4" /></Svg>,
  chev: () => <Svg cls="i--chev"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.6" /></Svg>,
  pin: () => <Svg><path d="M12 2a7.5 7.5 0 0 0-7.5 7.5C4.5 15 12 22 12 22s7.5-7 7.5-12.5A7.5 7.5 0 0 0 12 2Zm0 10.2a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6Z" fill="currentColor" /></Svg>,
  mail: () => <Svg><path d="M2.5 5h19v14h-19Z" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m3 6 9 7 9-7" fill="none" stroke="currentColor" strokeWidth="2" /></Svg>,
  play: () => <Svg cls="i--play"><path d="M7 4.5v15L19.5 12Z" fill="currentColor" /></Svg>,
  pause: () => <Svg><path d="M6.5 4.5h4v15h-4ZM13.5 4.5h4v15h-4Z" fill="currentColor" /></Svg>,
  ridge: () => <Svg cls="i--ridge" vb="0 0 24 12"><path d="M0 12C3 7 5.5 3.5 8.5 4.5c1.6.5 2.4 2 3.4 2C14 6.5 15.6 0 18.6.8 21 1.4 22.6 7 24 12Z" fill="currentColor" /></Svg>,
};

/* ---------- pictures ---------- */
// A complete <img>: real width and height read from the file at build time, lazy unless eager.
// pos: which part of the picture stays in view when its frame crops it (CSS object-position), such as '70% 50%'.
// now: load it at once, without raising its priority (eager does both)
export function Img({ file, alt, srcset, sizes, eager, now, cls, pos }) {
  const { asset } = useLinks();
  const wh = SIZES[file];
  if (!wh) throw new Error(`No size known for ${file}. Is it in public/assets/img?`);
  return (
    <img
      src={asset('img/' + file)}
      srcSet={srcset ? srcset.map(([f, w]) => `${asset('img/' + f)} ${w}w`).join(', ') : undefined}
      sizes={sizes}
      width={wh[0]} height={wh[1]} alt={alt}
      role={alt === '' ? 'presentation' : undefined}
      fetchPriority={eager ? 'high' : undefined}
      loading={eager || now ? undefined : 'lazy'}
      decoding="async"
      className={cls}
      style={pos ? { objectPosition: pos } : undefined}
    />
  );
}

// The srcset of a picture given as { file, small }: both widths are read from the files at build time.
export const srcsetOf = pic => (pic.small ? [[pic.small, SIZES[pic.small][0]], [pic.file, SIZES[pic.file][0]]] : undefined);

// The ridge line of the hills, drawn across the foot of a photograph. The front hill takes the colour of the ground below.
export const Ridge = () => (
  <svg className="ridge" viewBox="0 0 1440 190" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path className="ridge__back" d="M0 120C160 90 260 60 380 80S620 40 760 70s280-40 420-4 180-6 260-16V190H0Z" />
    <path className="ridge__front" d="M0 150c200-30 330-22 470-14s290-26 430-8 300-12 540-24V190H0Z" />
  </svg>
);

// A photograph behind a section under one flat tint. mobile gives a different picture below 768 px.
export function Bg({ file, tint, mobile }) {
  const { asset } = useLinks();
  const pic = <Img file={file} alt="" />;
  return (
    <div className="bg" aria-hidden="true">
      <div className="bg__layer">
        {mobile ? <picture><source media="(max-width: 767px)" srcSet={asset('img/' + mobile)} />{pic}</picture> : pic}
      </div>
      <span className={`bg__tint bg__tint--${tint}`} />
    </div>
  );
}

/* ---------- links and buttons ---------- */
export const Btn = ({ to, cls, children, ...rest }) => (
  <a className={cx('btn', cls)} href={to} {...rest}><span>{children}</span><Icon.arrow /></a>
);
export const Go = ({ to, children, ...rest }) => (
  <a className="go" href={to} {...rest}><span>{children}</span><Icon.arrow /></a>
);

export function Crumbs({ list }) {
  const { page } = useLinks();
  return (
    <nav aria-label="Breadcrumb">
      <ol className="crumbs">
        <li><a href={page('')}>Home</a></li>
        {list.map(([n, to], i) => (
          <li key={to}>{i === list.length - 1 ? <span aria-current="page">{n}</span> : <a href={page(to)}>{n}</a>}</li>
        ))}
      </ol>
    </nav>
  );
}

// The street and the email with line-break control, so they wrap cleanly on narrow screens. Keep in step with F.
export const Street = () => (
  <>RHBC Corporate Bldg., Damulog Road, Brgy.{' '}<span className="nowrap">Daang Pare</span></>
);
export const Address = () => <><Street />,<br />{F.town}, {F.province} {F.zip}</>;
export const Email = () => <>admin@<wbr />rabinohomebuilders<wbr />.estate</>;

// A licence number, or a list of them: "No. 0001404 and No. 0001405".   keeps each number with its "No.".
export const nos = v => [].concat(v).map(n => 'No. ' + n).join(' and ');

/* ---------- placeholders ---------- */
// A fact that is not known is never guessed: it shows as a visible box, and the build lists it in KULANG.md.
// One list for the whole build, even when the server bundle splits this module into several chunks.
const collected = () => (globalThis.__rhbKulang ||= []);
export const takeKulang = () => collected().splice(0);
export function K({ what }) {
  if (typeof window === 'undefined') collected().push({ what, shown: true });
  return <span className="kulang">{`[KULANG: ${what}]`}</span>;
}
// Something the owner has decided to leave off the site until it comes (a photograph, a site plan, a licence number).
// The visitor sees only children, words that promise nothing, or nothing at all; the build still lists it in
// KULANG.md, under its own heading, so it is not forgotten.
export function Pending({ what, children = null }) {
  if (typeof window === 'undefined') collected().push({ what, shown: false });
  return children;
}

/* ---------- reveals ---------- */
// <R kind="wipe|cover" delay={120}> appears as it enters the screen. See docs/design-system.md.
export function R({ as: Tag = 'div', kind = '', delay, className, style, children, ...rest }) {
  const [ref, state] = useReveal();
  return (
    <Tag ref={ref} data-reveal={kind} className={cx(className, revealClass(state)) || undefined}
      style={delay ? { ...style, '--delay': `${delay}ms` } : style} {...rest}>
      {children}
    </Tag>
  );
}

// A heading that arrives word by word. The full sentence stays its label, so a screen reader hears one sentence.
export function Words({ as: Tag = 'h2', text, className, ...rest }) {
  const [ref, state] = useReveal();
  const [split, setSplit] = useState(false);
  useEffect(() => { if (!still()) setSplit(true); }, []);
  return (
    <Tag ref={ref} data-reveal="words" className={cx(className, revealClass(state)) || undefined} aria-label={split ? text : undefined} {...rest}>
      {split ? text.split(' ').map((w, i) => (
        <Fragment key={i}>{i > 0 && ' '}<span className="w" aria-hidden="true"><span style={{ '--i': i }}>{w}</span></span></Fragment>
      )) : text}
    </Tag>
  );
}

// A first-screen heading whose words rise one by one as the page opens, like the Home hero's: CSS only (.rise-now),
// after the logo entrance when it plays. The words are split in the HTML itself, so nothing shifts when the script
// arrives; the full sentence stays the heading's label, so a screen reader hears one sentence.
export function RiseNow({ as: Tag = 'h1', text, className, ...rest }) {
  return (
    <Tag className={cx('rise-now', className)} aria-label={text} {...rest}>
      {text.split(' ').map((w, i) => (
        <Fragment key={i}>{i > 0 && ' '}<span className="w" aria-hidden="true"><span style={{ '--i': i }}>{w}</span></span></Fragment>
      ))}
    </Tag>
  );
}

// A number that counts from 0 when revealed. The real value is in the HTML, and screen readers hear it once.
// A number with decimals (51.6) counts with as many decimals.
export function Count({ n }) {
  const [ref, state] = useReveal();
  const [v, setV] = useState(String(n));
  useEffect(() => {
    if (state === 0) setV('0');
    if (state === 2) setV(String(n));
    if (state !== 1) return undefined;
    const end = Number(n), t0 = performance.now(), dur = 900;
    const dec = (String(n).split('.')[1] || '').length;
    let raf = 0;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      setV((end * (1 - (1 - p) ** 3)).toFixed(dec));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [state, n]);
  return <><span ref={ref} className="count" aria-hidden="true">{v}</span><span className="sr-only">{n}</span></>;
}
