/* Homepage composition. Owned by the story agent after scaffolding.
   Chapter order is the information architecture — change it only with the orchestrator. */
import Hero from './Hero';
import Nav from './Nav';
import Manifesto from './Manifesto';
import WorkRail from './WorkRail';
import Experience from './Experience';
import Upstream from './Upstream';
import Signal from './Signal';
import HomeTerminal from './HomeTerminal';
import Contact from './Contact';
import SmoothScroll from './SmoothScroll';
import HomePalette from './HomePalette';

export default function HomePage() {
  return (
    <div className="nx nx-root nx-home">
      <SmoothScroll />
      <a className="nx-skip nx-sr" href="#main">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Manifesto />
        <WorkRail />
        <Experience />
        <Upstream />
        <Signal />
        <HomeTerminal />
      </main>
      <Contact />
      <HomePalette />
      <div className="nx-grain" aria-hidden="true" />
    </div>
  );
}
