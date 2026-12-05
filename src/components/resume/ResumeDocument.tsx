import { profile } from '@/lib/profile';
import { contactLinks, linksFor, resumeCertifications, upstreamSummary, type ProjectLink } from './data';

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section className="rs-section" aria-labelledby={`rs-${id}`} data-rv>
      <div className="rs-head">
        <h2 id={`rs-${id}`} className="nx-label rs-head__title">
          {title}
        </h2>
        <span className="rs-head__rule" aria-hidden />
      </div>
      {children}
    </section>
  );
}

function Links({ links }: { links: ProjectLink[] }) {
  if (!links.length) return null;
  return (
    <span className="rs-links">
      {links.map((l) => (
        <a key={l.href} href={l.href} className="rs-ext" target="_blank" rel="noopener noreferrer">
          {l.text}
        </a>
      ))}
    </span>
  );
}

export function ResumeDocument() {
  return (
    <article className="rs-sheet">
      <header className="rs-top" data-rise>
        <h1 className="nx-display rs-name">
          Nakshatra <em>Kundlas</em>
        </h1>
        <p className="rs-title">
          {profile.title} <span className="nx-live rs-cursor" aria-hidden />
        </p>
        <p className="rs-contact">
          <span>{profile.location}</span>
          <span data-phone hidden></span>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </p>
        <p className="rs-contact rs-contact--links">
          {contactLinks.map((l) => (
            <a key={l.label} href={l.href} className="rs-ext" target="_blank" rel="noopener noreferrer">
              {l.text}
            </a>
          ))}
        </p>
      </header>

      <Section id="summary" title="Summary">
        <p className="rs-summary">{profile.summary}</p>
      </Section>

      <Section id="experience" title="Experience">
        <ol className="rs-list nx-bars">
          {profile.experience.map((job) => (
            <li key={`${job.organization}-${job.period}`} className="rs-item rs-item--row">
              <div className="rs-item__head">
                <h3 className="rs-item__title">
                  {job.role}
                  <span className="rs-sep"> - </span>
                  <span className="rs-item__org">{job.organization}</span>
                </h3>
                <p className="rs-item__period nx-mono">{job.period}</p>
              </div>
              <p className="rs-item__meta">{job.type}</p>
              <ul className="rs-bullets">
                {job.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
              <p className="rs-stack">
                <span className="rs-stack__k">Stack: </span>
                {job.stack.join(', ')}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="projects" title="Projects">
        <ol className="rs-list nx-bars">
          {profile.resumeProjects.map((p) => (
            <li key={p.name} className="rs-item rs-item--row">
              <div className="rs-item__head">
                <h3 className="rs-item__title">{p.title}</h3>
                <Links links={linksFor(p.name)} />
              </div>
              <p className="rs-stack rs-stack--top">{p.stack.join(' · ')}</p>
              <ul className="rs-bullets">
                {p.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <h3 className="rs-sub nx-label">Additional projects</h3>
        <ul className="rs-extras nx-bars">
          {profile.resumeExtras.map((x) => (
            <li key={x.name} className="rs-item rs-extra">
              <span className="rs-extra__name">{x.name}</span>
              <span className="rs-sep"> - </span>
              <span className="rs-extra__line">{x.line}</span>
              <Links links={linksFor(x.name)} />
            </li>
          ))}
        </ul>
        <p className="rs-oss">
          <span className="rs-oss__k">Open source: </span>
          {upstreamSummary.count} merged upstream pull requests to {upstreamSummary.repos.join(' and ')}.
        </p>
      </Section>

      <Section id="skills" title="Skills">
        <ul className="rs-skills nx-bars">
          {profile.skills.map((g) => (
            <li key={g.group}>
              <span className="rs-skills__group">{g.group}</span>
              <span className="rs-skills__sep">: </span>
              <span className="rs-skills__items">{g.items.join(', ')}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="education" title="Education">
        <div className="rs-item rs-item--row">
          <div className="rs-item__head">
            <h3 className="rs-item__title">{profile.education.degree}</h3>
            <p className="rs-item__period nx-mono">{profile.education.years}</p>
          </div>
          <p className="rs-item__meta">{profile.education.institution}</p>
        </div>
      </Section>

      <Section id="certifications" title="Certifications">
        <ul className="rs-certs nx-bars">
          {resumeCertifications.map((c) => (
            <li key={c.name}>
              <span className="rs-certs__name">{c.name}</span>
              <span className="rs-sep"> - </span>
              <span className="rs-certs__issuer">{c.issuer}</span>
              <span className="rs-certs__date nx-mono">{c.date}</span>
            </li>
          ))}
        </ul>
      </Section>
    </article>
  );
}
