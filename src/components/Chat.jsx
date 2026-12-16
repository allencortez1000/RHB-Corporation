// The chat: a button in the corner of every page that opens a conversation with the website's assistant. The answers
// come from /api/chat (netlify/functions/chat/), which knows only what the website says. The conversation is kept for
// the visit (sessionStorage), so it follows the visitor from page to page. See docs/chat.md.
import { Fragment, useEffect, useRef, useState } from 'react';
import { F } from '../data/facts.js';
import { cx } from '../lib/links.jsx';
import { Icon } from './ui.jsx';

const KEY = 'rhb-chat';
// a speech bubble with three dots: not the Messenger mark, which the site uses for Messenger itself
const Bubble = () => (
  <svg className="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M4 4.5h16a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H10l-5 4v-4H4A1.5 1.5 0 0 1 2.5 16V6A1.5 1.5 0 0 1 4 4.5Z" fill="currentColor" />
    <circle cx="8" cy="11" r="1.4" fill="var(--cta)" /><circle cx="12" cy="11" r="1.4" fill="var(--cta)" /><circle cx="16" cy="11" r="1.4" fill="var(--cta)" />
  </svg>
);
const MAX_TURNS = 20;   // as in the function
const STARTERS = ['What house models do you have?', 'Ilan ang bedroom ng Hera?', 'Where are your projects?', 'How do I buy a house?'];

// An answer as text, with its paths, web addresses and the phone number made into links
const LINK = /(https?:\/\/[^\s)]+[^\s).,!?]|\/(?:[a-z0-9-]+\/)+(?:#[a-z-]+)?|\/contact\/#visit|\(047\) 643-0266)/gi;
function Rich({ text }) {
  return text.split('\n').map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line.split(LINK).map((part, k) => {
        if (k % 2 === 0) return part;
        const href = part.startsWith('(047)') ? `tel:${F.tel}` : part;
        const external = /^https?:/.test(part) && !part.includes('rabinohomebuilders');
        return <a key={k} href={href} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>{part}</a>;
      })}
    </Fragment>
  ));
}

export default function Chat() {
  const [open, setOpen] = useState(false);
  const [list, setList] = useState([]);          // { role, content }
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const log = useRef(null), input = useRef(null), button = useRef(null), pending = useRef(null), changed = useRef(false);

  useEffect(() => { try { setList(JSON.parse(sessionStorage.getItem(KEY)) || []); } catch { /* a fresh chat */ } }, []);
  // kept only once the visitor has asked something here, so opening a page never wipes the conversation it brings
  useEffect(() => { if (changed.current) try { sessionStorage.setItem(KEY, JSON.stringify(list)); } catch { /* private mode */ } }, [list]);
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [list, open]);
  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onKey = e => { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);

  // a new conversation: the answer on its way is dropped, and the old one is wiped from this visit too
  function reset() {
    pending.current?.abort();
    pending.current = null;
    setList([]); setDraft(''); setBusy(false);
    try { sessionStorage.removeItem(KEY); } catch { /* private mode */ }
    input.current?.focus();
  }

  async function ask(question) {
    const q = question.trim();
    if (!q || busy) return;
    changed.current = true;
    // the last turns only, starting with a question
    let history = [...list.filter(m => m.content), { role: 'user', content: q }].slice(-(MAX_TURNS - 1));
    if (history[0].role !== 'user') history = history.slice(1);
    setList([...history, { role: 'assistant', content: '' }]);
    setDraft('');
    setBusy(true);
    const put = content => setList(l => [...l.slice(0, -1), { role: 'assistant', content }]);
    let answer = '';
    try {
      const ctl = new AbortController();
      pending.current = ctl;
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: history }), signal: ctl.signal });
      if (!res.ok || !res.body) {
        answer = res.status === 429 ? await res.text() : `Pasensya, the chat is not available right now. Please call ${F.phone} or use the visit form: /contact/#visit`;
      } else {
        const reader = res.body.getReader(), dec = new TextDecoder();
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          if (pending.current !== ctl) return;   // the chat was started again
          answer += dec.decode(value, { stream: true });
          put(answer);
        }
      }
    } catch (e) {
      if (e?.name === 'AbortError') return;
      answer = `Pasensya, the chat could not connect. Please call ${F.phone} or use the visit form: /contact/#visit`;
    }
    pending.current = null;
    put(answer.trim() || `Pasensya, walang sagot. Please call ${F.phone}.`);
    setBusy(false);
    input.current?.focus();
  }

  return (
    <div className={cx('chat', open && 'is-open')}>
      {open && (
        <section className="chat__panel" role="dialog" aria-modal="false" aria-labelledby="chat-h">
          <header className="chat__head">
            <div>
              <h2 id="chat-h" className="chat__title">Ask about our homes</h2>
              <p className="chat__sub">Answers come from this website. English or Tagalog.</p>
            </div>
            <div className="chat__tools">
              <button type="button" className="chat__close" onClick={reset} disabled={!list.length} aria-label="Start a new chat" title="Start a new chat">
                <svg className="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 12a8 8 0 1 1-2.35-5.65M20 4v4.5h-4.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
              <button type="button" className="chat__close" onClick={() => { setOpen(false); button.current?.focus(); }} aria-label="Close the chat" title="Close"><Icon.close /></button>
            </div>
          </header>
          <div className="chat__log" ref={log} aria-live="polite">
            <p className="chat__msg chat__msg--bot">Hi! I can tell you about our house models, our projects in Bataan, and how to buy. What would you like to know?</p>
            {list.map((m, i) => (
              <p key={i} className={cx('chat__msg', m.role === 'user' ? 'chat__msg--me' : 'chat__msg--bot', !m.content && 'is-typing')}>
                {m.content ? (m.role === 'user' ? m.content : <Rich text={m.content} />) : <span className="chat__dots" aria-label="Typing"><i /><i /><i /></span>}
              </p>
            ))}
            {!list.length && (
              <div className="chat__starters">
                {STARTERS.map(s => <button key={s} type="button" onClick={() => ask(s)}>{s}</button>)}
              </div>
            )}
          </div>
          <form className="chat__form" onSubmit={e => { e.preventDefault(); ask(draft); }}>
            <label className="sr-only" htmlFor="chat-q">Your question</label>
            <textarea id="chat-q" ref={input} rows={1} maxLength={1500} value={draft} placeholder="Type your question…"
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); ask(draft); } }} />
            <button type="submit" className="chat__send" disabled={busy || !draft.trim()} aria-label="Send"><Icon.arrow /></button>
          </form>
          <p className="chat__fine">For prices and terms, call {F.phone}. Please don’t share personal details here.</p>
        </section>
      )}
      <button type="button" ref={button} className="chat__open" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        {open ? <Icon.close /> : <Bubble />}<span>{open ? 'Close' : 'Ask us'}</span>
      </button>
    </div>
  );
}
