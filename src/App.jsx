// The whole page: the logo entrance, the header, <main>, and the footer.
// An immersive page (a walkthrough) is <main> alone: it draws its own bar, and the logo entrance does not play on it.
import { PageContext } from './lib/links.jsx';
import Intro from './components/Intro.jsx';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Chat from './components/Chat.jsx';

export default function App({ p, Body }) {
  if (p.immersive) {
    return (
      <PageContext.Provider value={{ path: p.path }}>
        <main id="main"><Body {...(p.props || {})} /></main>
      </PageContext.Provider>
    );
  }
  return (
    <PageContext.Provider value={{ path: p.path }}>
      <Intro />
      <Header p={p} />
      <main id="main" tabIndex={-1}>
        <Body {...(p.props || {})} />
      </main>
      {!p.bare && <Footer p={p} />}
      <Chat />
    </PageContext.Provider>
  );
}
