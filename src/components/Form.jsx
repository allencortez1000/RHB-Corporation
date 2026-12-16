// The site visit form: the short one in the footer, and the full one on Contact. See docs/behaviour.md.
// It is sent through Netlify Forms (settings.js), straight to the office's inbox: nothing opens the visitor's email app.
// With JavaScript the fields are checked here, the request is posted in the background, and the Thank you page opens
// only when Netlify has taken it; if not, the form says so and keeps what was typed. Without JavaScript the browser
// checks the required fields, posts the form itself, and Netlify shows the Thank you page.
// The hidden form-name field tells Netlify which form a request belongs to; bot-field is a trap for spam robots
// (a person never sees it, so a request with it filled in is dropped by Netlify).
import { useEffect, useRef, useState } from 'react';
import { ALL_PROJECTS, F } from '../data/facts.js';
import { MODELS } from '../data/models.js';
import { FORM_ACTION, FORM_NAMES } from '../settings.js';
import { cx, useLinks } from '../lib/links.jsx';
import { Icon } from './ui.jsx';

const CHOICES = ['Not sure yet', ...ALL_PROJECTS.map(x => x.name), ...MODELS.map(m => `${m.name} house model`)];

const RULES = {
  name: v => (v.trim().length >= 2 ? '' : 'Please write your name, at least 2 characters.'),
  mobile: v => (v.replace(/\D/g, '').length >= 10 ? '' : 'Please write a mobile number with at least 10 digits.'),
  email: v => (!v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please check the email address, or leave it empty.'),
  consent: (v, el) => (el.checked ? '' : 'Please tick the box, so the office may contact you about your visit.'),
};

export default function Form({ kind }) {
  const { page } = useLinks();
  const full = kind === 'full';
  const id = s => `${kind}-${s}`;
  const ref = useRef(null);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState({ text: '', tone: '' });
  const [sending, setSending] = useState(false);
  // the browser's own checks stay on until this script runs, for a visitor without JavaScript
  const [js, setJs] = useState(false);
  const name = FORM_NAMES[kind];

  // ?about=<name> selects that subdivision or model in the list.
  useEffect(() => {
    setJs(true);
    const about = new URLSearchParams(location.search).get('about');
    const sel = ref.current && ref.current.elements.interest;
    if (!about || !sel) return;
    const opt = [...sel.options].find(o => o.value.toLowerCase() === about.trim().toLowerCase());
    if (opt) sel.value = opt.value;
  }, []);

  const check = el => {
    const rule = RULES[el.name];
    if (!rule) return '';
    const msg = rule(el.value, el);
    setErrors(e => ({ ...e, [el.name]: msg }));
    return msg;
  };
  const onBlur = e => { if (RULES[e.target.name]) { setTouched(t => ({ ...t, [e.target.name]: true })); check(e.target); } };
  const onChange = e => { if (touched[e.target.name]) check(e.target); };

  async function onSubmit(e) {
    e.preventDefault();
    const form = ref.current;
    const els = Object.keys(RULES).map(n => form.elements[n]).filter(Boolean);
    const bad = els.filter(el => check(el));
    setTouched(Object.fromEntries(els.map(el => [el.name, true])));
    if (bad.length) {
      setStatus({ text: bad.length === 1 ? 'Please check the field marked above.' : `Please check the ${bad.length} fields marked above.`, tone: 'error' });
      bad[0].focus();
      return;
    }
    setSending(true);
    setStatus({ text: '', tone: '' });
    try {
      const res = await fetch(form.getAttribute('action'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString(),
      });
      if (!res.ok) throw new Error(String(res.status));
      location.href = page('thank-you');
    } catch {
      setSending(false);
      setStatus({ text: `Sorry, your request did not go through. Please try again, call our ${F.phoneTo.toLowerCase()} on ${F.phone}, or send us a message on Messenger.`, tone: 'error' });
    }
  }

  // A plain function, not a component: the inputs keep their identity, focus and text across re-renders.
  const field = (name, label, control, { opt, wide } = {}) => (
    <div className={cx('field', wide && 'field--wide', errors[name] && 'has-error')}>
      <label htmlFor={id(name)}>{label}{opt && <span className="field__opt"> (optional)</span>}</label>
      {control}
      <p className="error" id={`${id(name)}-err`} hidden={!errors[name]}>{errors[name]}</p>
    </div>
  );
  const a11y = name => ({ id: id(name), name, 'aria-describedby': `${id(name)}-err`, 'aria-invalid': errors[name] ? true : undefined, onBlur, onChange });

  return (
    <form ref={ref} className={`form form--${kind}`} data-form="" name={name} method="post" action={FORM_ACTION}
      data-netlify="true" netlify-honeypot="bot-field" noValidate={js} onSubmit={onSubmit}>
      <input type="hidden" name="form-name" value={name} />
      <p className="form__trap" hidden><label>Leave this empty: <input name="bot-field" tabIndex={-1} autoComplete="off" /></label></p>
      <div className="form__grid">
        {field('name', 'Your name', <input {...a11y('name')} type="text" autoComplete="name" required />)}
        {field('mobile', 'Mobile number', <input {...a11y('mobile')} type="tel" inputMode="tel" autoComplete="tel" required />)}
        {full && field('email', 'Email', <input {...a11y('email')} type="email" autoComplete="email" />, { opt: true })}
        {field('interest', 'What would you like to see?', <select {...a11y('interest')}>{CHOICES.map(c => <option key={c} value={c}>{c}</option>)}</select>, { wide: !full })}
        {full && field('date', 'Preferred date', <input {...a11y('date')} type="date" />, { opt: true })}
        {full && field('message', 'Message', <textarea {...a11y('message')} rows={4} />, { opt: true, wide: true })}
      </div>
      <div className={cx('check', errors.consent && 'has-error')}>
        <input {...a11y('consent')} type="checkbox" value="yes" required />
        <label htmlFor={id('consent')}>I agree to be contacted about this request, as the <a className="link" href={page('privacy')}>Privacy Policy</a> describes.</label>
        <p className="error" id={`${id('consent')}-err`} hidden={!errors.consent}>{errors.consent}</p>
      </div>
      <button className="btn btn--block" type="submit" disabled={sending}><span>{sending ? 'Sending…' : 'Book a site visit'}</span><Icon.arrow /></button>
      <p className={cx('form__status', status.tone && `is-${status.tone}`)} role="status" aria-live="polite">{status.text}</p>
      <p className="form__note">Your request goes straight to our office’s inbox, and we will get in touch to arrange your visit.</p>
    </form>
  );
}
