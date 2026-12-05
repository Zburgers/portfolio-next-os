/* STUB — owned by the sections agent. Keep the section id "signal" (nav + tests use it). */
import { SectionHead } from './ui/SectionHead';

export default function Signal() {
  return (
    <section id="signal" className="nx-section" aria-labelledby="signal-title">
      <div className="nx-wrap">
        <SectionHead index="05" label="Live signal" title="What I shipped this month." titleId="signal-title" />
      </div>
    </section>
  );
}
