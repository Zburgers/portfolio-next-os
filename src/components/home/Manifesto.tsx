/* STUB — owned by the story agent. Keep the section id "about" (nav + tests use it). */
import { SectionHead } from './ui/SectionHead';

export default function Manifesto() {
  return (
    <section id="about" className="nx-section" aria-labelledby="about-title">
      <div className="nx-wrap">
        <SectionHead index="01" label="About" title="I build the parts that keep working." titleId="about-title" />
      </div>
    </section>
  );
}
