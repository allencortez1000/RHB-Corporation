import { F, FAQ } from '../data/facts.js';
import { MODELS } from '../data/models.js';
import { useLinks } from '../lib/links.jsx';
import { PhotoBand, Steps, Terms } from '../components/sections.jsx';
import { Btn, Email, Go, R, Words } from '../components/ui.jsx';

// 'Melvin and Joyce': the names of the models with that kind of financing
const namesWith = kind => MODELS.filter(m => m.pay?.kind === kind).map(m => m.name).join(', ').replace(/, ([^,]*)$/, ' and $1');
const FINANCING = [['in-house', 'In-house financing'], ['pag-ibig', 'Pag-IBIG']].filter(([k]) => MODELS.some(m => m.pay?.kind === k));

export default function HowToBuy() {
  const { page, visitUrl } = useLinks();
  const sample = MODELS.find(m => m.slug === 'melvin');
  return (
    <>
      <PhotoBand id="buy-h" crumbs={[['How to Buy', 'how-to-buy']]} title="Four steps, in order." eager
        pic={{ file: 'hero-interior-1600.jpg', srcset: [['hero-interior-960.jpg', 960], ['hero-interior-1600.jpg', 1600]], alt: 'The living area and stairs inside a finished house', tag: 'Actual photo' }}>
        <p className="lede">Buying a lot or a house from {F.name} follows the same four steps. Start with a visit, so you see the place before you decide.</p>
        <Btn to={visitUrl()}>Book a site visit</Btn>
      </PhotoBand>

      <section className="section section--mist" aria-labelledby="steps-h">
        <div className="container">
          <header className="section__head"><p className="eyebrow">The steps</p><Words as="h2" id="steps-h" text="From visit to keys." /></header>
          <Steps />
        </div>
      </section>

      <section className="section" aria-labelledby="calc-h">
        <div className="container">
          <header className="section__head">
            <p className="eyebrow">A sample computation</p>
            <Words as="h2" id="calc-h" text="How the stages add up." />
            <R as="p" className="lede" delay={80}>The published terms for the {sample.name} house model, as an example. Each house model has its own; lot prices and terms differ per project.</R>
          </header>
          <Terms m={sample} />
          <p className="note">See the terms of every model on its page, under <a className="link" href={page('house-models')}>House Models</a>.</p>
        </div>
      </section>

      <section className="section section--mist" aria-labelledby="pay-h">
        <div className="container split split--even">
          <div className="split__text">
            <p className="eyebrow">Ways to pay</p>
            <Words as="h2" id="pay-h" text={FINANCING.length > 1 ? 'In-house, or with Pag-IBIG.' : 'Pay the developer directly.'} />
            <ul className="pills">
              {FINANCING.map(([k, label]) => <li key={k}><strong>{label}:</strong> {namesWith(k)}</li>)}
            </ul>
            <p className="note">As published for the house models. Ask the office which financing applies to the lot or house you choose, and about paying in cash.</p>
          </div>
          <R className="licence">
            {/* the owner's choice (10 December 2026): send these questions to the marketing team, not list them here */}
            <h3>Financing and requirements</h3>
            <p>Ask our marketing team which financing applies to the lot or house you choose, and what to bring when you buy.</p>
            <dl className="spec">
              <div><dt>Phone</dt><dd><a className="link" href={`tel:${F.tel}`}>{F.phone}</a></dd></div>
              <div><dt>Email</dt><dd><a className="link" href={`mailto:${F.email}`}><Email /></a></dd></div>
              <div><dt>Messenger</dt><dd><a className="link" href={F.messenger} rel="noopener">Send a message</a></dd></div>
            </dl>
          </R>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-h">
        <div className="container split split--faq">
          <header className="split__text">
            <p className="eyebrow">Questions</p>
            <Words as="h2" id="faq-h" text="Asked often." />
            <p>Not answered here?</p>
            <p><Go to={visitUrl()}>Ask the office</Go></p>
          </header>
          <div className="faq">
            {FAQ.map(([q, a], i) => (
              <details key={q} open={i === 0}>
                <summary><span>{q}</span><i aria-hidden="true" /></summary>
                <div className="faq__a"><p>{a}</p></div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
