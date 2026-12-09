// The whole page: the logo entrance, the header, <main>, and the footer.
import { PageContext } from './lib/links.jsx';
import Intro from './components/Intro.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';

export default function App({ p, Body }) {
  return (
    <PageContext.Provider value={{ path: p.path }}>
      <Intro />
      <Header p={p} />
      <main id="main" tabIndex={-1}>
        <Body {...(p.props || {})} />
      </main>
      {!p.bare && <Footer p={p} />}
    </PageContext.Provider>
  );
}
