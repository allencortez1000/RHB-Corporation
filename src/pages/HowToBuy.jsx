import { F, FAQ } from '../data/facts.js';
import { useLinks } from '../lib/links.jsx';
import { PhotoBand, PriceTable, Steps } from '../components/sections.jsx';
import { Btn, Go, K, R, Words } from '../components/ui.jsx';

export default function HowToBuy() {
  const { visitUrl } = useLinks();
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
            <R as="p" className="lede" delay={80}>The published terms for the Joyce house model, as an example. Lot prices and terms differ per project.</R>
          </header>
          <PriceTable />
        </div>
      </section>

      <section className="section section--mist" aria-labelledby="pay-h">
        <div className="container split split--even">
          <div className="split__text">
            <p className="eyebrow">Ways to pay</p>
            <Words as="h2" id="pay-h" text="Cash, or over time." />
            <ul className="discounts">
              <li><strong>Spot cash:</strong> 5% less</li>
              <li><strong>50% down payment:</strong> 2.5% less</li>
            </ul>
            <p className="note">These discounts are published for the Joyce house model. Ask the office which apply when you buy.</p>
          </div>
          <R className="licence">
            <h3>Financing</h3>
            <p><K what="financing na tinatanggap: Pag-IBIG, bank, in-house" /></p>
            <h3>What to bring</h3>
            <p><K what="listahan ng requirements sa pagbili" /></p>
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
