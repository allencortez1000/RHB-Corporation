// How to Buy: the four steps, kept as they are, and the price section. The owner had the sample computation, the
// list of financing per model and the questions taken off on 11 December 2026: prices, terms and reservation fees are
// for the marketing department to give (ASK in facts.js), and a chatbot is to answer questions later.
import { F } from '../data/facts.js';
import { useLinks } from '../lib/links.jsx';
import { PhotoBand, PriceAsk, Steps } from '../components/sections.jsx';
import { Btn, Words } from '../components/ui.jsx';

export default function HowToBuy() {
  const { visitUrl } = useLinks();
  return (
    <>
      <PhotoBand id="buy-h" crumbs={[['How to Buy', 'how-to-buy']]} title="Four steps, in order." eager
        pic={{ file: 'hero-interior-1600.jpg', srcset: [['hero-interior-960.jpg', 960], ['hero-interior-1600.jpg', 1600]], alt: 'The living area and stairs inside a finished house', tag: 'Actual photo' }}>
        <p className="lede">Buying a lot or a house from {F.name} follows the same four steps. Start with a visit, so you see the place before you decide.</p>
        <Btn to={visitUrl()}>Book a site visit</Btn>
      </PhotoBand>

      <section className="section section--cream" aria-labelledby="steps-h">
        <div className="container">
          <header className="section__head"><p className="eyebrow">The steps</p><Words as="h2" id="steps-h" text="From visit to keys." /></header>
          <Steps />
        </div>
      </section>

      <PriceAsk keys={['price', 'reservation']}
        text="Prices, payment terms, reservation fees and the lots available are handled by our marketing department. Ask them which financing applies to the lot or house you choose, and what to bring when you buy." />
    </>
  );
}
