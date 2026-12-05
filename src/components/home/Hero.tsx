/* STUB — owned by the hero/ASCII agent. Keep id="top" and a single <h1>. */
import { profile } from '@/lib/profile';

export default function Hero() {
  return (
    <section id="top" className="nx-hero" aria-label="Introduction">
      <div className="nx-wrap" style={{ minHeight: '100svh', display: 'grid', alignContent: 'center' }}>
        <p className="nx-label">{profile.name} — {profile.title}</p>
        <h1 className="nx-display" style={{ fontSize: 'var(--nx-step-4)' }}>
          I build the parts that <em>keep working.</em>
        </h1>
      </div>
    </section>
  );
}
