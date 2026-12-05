'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail, MapPin, Monitor } from 'lucide-react';
import { profile } from '@/lib/profile';
import { projects } from '@/lib/projects';
import {
  CertGrid, ProjectLinks, ProjectMedia, Reveal, ShippingNow, StatsRow, StatusChip, UpstreamList,
} from './parts';

const sections = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'upstream', label: 'Open source' },
  { id: 'contact', label: 'Contact' },
] as const;

const featured = projects.filter((p) => p.featured);
const more = projects.filter((p) => !p.featured);

function Headline() {
  const reduce = useReducedMotion();
  const lines: { words: string[]; em?: boolean }[] = [
    { words: ['Build', 'the', 'parts'] },
    { words: ['that', 'keep', 'working.'], em: true },
  ];
  let n = 0;
  return (
    <h1 className="wk-h1">
      {lines.map((line, li) => (
        <span className={`wk-h1-line${line.em ? ' is-em' : ''}`} key={li}>
          {line.words.map((w, wi) => {
            const i = n++;
            return (
              <Fragment key={wi}>
              <span className="wk-word-mask">
                <motion.span
                  className="wk-word"
                  initial={reduce ? false : { y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.5, delay: 0.04 * i, ease: [0.22, 1, 0.36, 1] }}
                >
                  {w}
                </motion.span>
              </span>
              {wi < line.words.length - 1 ? ' ' : ''}
              </Fragment>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

function NowTicker() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % profile.now.length), 3800);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="wk-now" aria-live="off">
      <span className="wk-now-label"><i aria-hidden="true" />NOW</span>
      <div className="wk-now-window">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={i}
            className="wk-now-text"
            initial={reduce ? false : { y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? undefined : { y: -12, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            {profile.now[i]}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="wk-now-count" aria-hidden="true">{String(i + 1).padStart(2, '0')}/{String(profile.now.length).padStart(2, '0')}</span>
    </div>
  );
}

function SectionHead({ index, label, title, children, as: H = 'h2' }: { index: string; label: string; title: string; children?: React.ReactNode; as?: 'h2' | 'h3' }) {
  return (
    <Reveal className="wk-head">
      <p className="wk-kicker"><span>{index}</span>{label}</p>
      <H className="wk-h2">{title}</H>
      {children && <p className="wk-head-sub">{children}</p>}
    </Reveal>
  );
}

export default function WorkPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string>('');

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = root.scrollHeight - root.clientHeight;
      if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? root.scrollTop / max : 0})`;
      const line = lineRef.current;
      if (line && fillRef.current) {
        const r = line.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (root.clientHeight * 0.65 - r.top) / r.height));
        fillRef.current.style.transform = `scaleY(${p})`;
        line.style.setProperty('--p', String(p));
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    root.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { root, rootMargin: '-30% 0px -60% 0px' },
    );
    const targets = ['top', ...sections.map((s) => s.id)].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    targets.forEach((t) => io.observe(t));
    return () => {
      root.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const current = profile.experience[0];

  return (
    <div className="wk" ref={rootRef}>
      <header className="wk-nav">
        <div className="wk-nav-in">
          <a className="wk-brand" href="#top" aria-label={`${profile.name}, home`}>NK<span>.</span></a>
          <nav aria-label="Main navigation">
            <LayoutGroup id="wk-nav">
              {sections.map((s) => (
                <a key={s.id} href={`#${s.id}`} className={active === s.id ? 'is-active' : ''} aria-current={active === s.id ? 'true' : undefined}>
                  {active === s.id && <motion.i layoutId="wk-pill" className="wk-pill" transition={{ type: 'spring', stiffness: 520, damping: 40 }} />}
                  <span>{s.label}</span>
                </a>
              ))}
            </LayoutGroup>
          </nav>
          <a className="wk-nav-resume" href={profile.resumeUrl} target="_blank" rel="noreferrer">Résumé <ArrowUpRight size={14} aria-hidden="true" /></a>
        </div>
        <div className="wk-progress" aria-hidden="true"><div ref={barRef} /></div>
      </header>

      <main>
        <section id="top" className="wk-hero">
          <div className="wk-wrap wk-hero-grid">
            <div className="wk-hero-copy">
              <p className="wk-eyebrow">{profile.title}<span aria-hidden="true">/</span><MapPin size={13} aria-hidden="true" />{profile.location}</p>
              <Headline />
              <motion.p className="wk-lede" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.25 }}>{profile.summary}</motion.p>
              <NowTicker />
              <div className="wk-cta">
                <a className="wk-btn wk-btn-primary" href="#work">Explore work <ArrowDown size={16} aria-hidden="true" /></a>
                <a className="wk-btn" href={profile.resumeUrl} target="_blank" rel="noreferrer">Résumé <ArrowUpRight size={15} aria-hidden="true" /></a>
                <a className="wk-btn wk-btn-ghost wk-desktop-only" href="/?mode=os"><Monitor size={15} aria-hidden="true" /> Open workstation</a>
              </div>
            </div>
            <motion.aside className="wk-card" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, delay: 0.1 }} aria-label="Profile summary">
              <div className="wk-card-top"><span>PROFILE</span><span>NK / 26</span></div>
              <div className="wk-card-id">
                <img src={profile.avatarUrl} alt="" width="72" height="72" />
                <div><strong>{profile.name}</strong><span>{profile.title}</span></div>
              </div>
              <dl className="wk-card-rows">
                <div><dt>Currently</dt><dd>{current.role}, {current.organization}</dd></div>
                <div><dt>Education</dt><dd>{profile.education.institution} · {profile.education.years}</dd></div>
                <div><dt>Writes</dt><dd>{profile.languages.join(' · ')}</dd></div>
                <div><dt>Runs on</dt><dd>{profile.distro} · {profile.shell} · {profile.editor}</dd></div>
              </dl>
            </motion.aside>
          </div>
        </section>

        <section className="wk-band" aria-label="At a glance">
          <div className="wk-wrap">
            <StatsRow />
            <Reveal><ShippingNow /></Reveal>
          </div>
        </section>

        <section id="work" className="wk-section">
          <div className="wk-wrap">
            <SectionHead index="01" label="Selected work" title="Built to be useful.">
              Systems, tools and research I have built, most with public source.
            </SectionHead>

            <div className="wk-featured">
              {featured.map((p, i) => (
                <Reveal as="article" key={p.name} delay={(i % 2) * 0.06} className="wk-feature">
                  <ProjectMedia project={p} rich />
                  <div className="wk-feature-body">
                    <div className="wk-meta"><span className="wk-idx">{String(i + 1).padStart(2, '0')}</span><span>{p.category}</span>{p.year && <span>{p.year}</span>}<StatusChip status={p.status} /></div>
                    <h3>{p.name}</h3>
                    <p>{p.description}</p>
                    <ul aria-label={`${p.name} technologies`}>{p.techStack.map((t) => <li key={t}>{t}</li>)}</ul>
                    <ProjectLinks project={p} />
                  </div>
                </Reveal>
              ))}
            </div>

            <Reveal className="wk-subhead"><h3>More work</h3><span>{more.length} projects</span></Reveal>
            <div className="wk-more">
              {more.map((p, i) => (
                <Reveal as="article" key={p.name} delay={(i % 3) * 0.05} className="wk-tile">
                  <ProjectMedia project={p} />
                  <div className="wk-tile-body">
                    <div className="wk-meta"><span>{p.category}</span>{p.year && <span>{p.year}</span>}<StatusChip status={p.status} /></div>
                    <h4>{p.name}</h4>
                    <p>{p.description}</p>
                    <ul aria-label={`${p.name} technologies`}>{p.techStack.map((t) => <li key={t}>{t}</li>)}</ul>
                    <ProjectLinks project={p} />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section id="experience" className="wk-section wk-alt">
          <div className="wk-wrap">
            <SectionHead index="02" label="Experience" title="Production work, open source, and the systems around them." />
            <div className="wk-timeline" ref={lineRef}>
              <div className="wk-rail" aria-hidden="true"><div ref={fillRef} /></div>
              {profile.experience.map((r) => (
                <Reveal as="article" key={r.organization} className="wk-role">
                  <i className="wk-dot" aria-hidden="true" />
                  <div className="wk-role-when"><span>{r.period}</span><span>{r.type}</span></div>
                  <div className="wk-role-body"><h3>{r.role}</h3><p className="wk-org">{r.organization}</p><p>{r.summary}</p></div>
                </Reveal>
              ))}
              <Reveal as="article" className="wk-role">
                <i className="wk-dot" aria-hidden="true" />
                <div className="wk-role-when"><span>{profile.education.years}</span><span>Education</span></div>
                <div className="wk-role-body"><h3>{profile.education.degree}</h3><p className="wk-org">{profile.education.institution}</p></div>
              </Reveal>
            </div>
            <Reveal className="wk-tools">
              {profile.capabilities.map((c) => (<div key={c.area}><h4>{c.area}</h4><p>{c.tools}</p></div>))}
            </Reveal>
          </div>
        </section>

        <section id="upstream" className="wk-section">
          <div className="wk-wrap">
            <SectionHead index="03" label="Open source" title="Merged upstream.">
              Pull requests accepted into other people’s projects, each linked to the public merge.
            </SectionHead>
            <UpstreamList />
            <Reveal className="wk-subhead"><h3>Certifications</h3><span>{profile.certifications.length} completed</span></Reveal>
            <CertGrid />
          </div>
        </section>

        <section id="contact" className="wk-section wk-contact">
          <div className="wk-wrap">
            <SectionHead index="04" label="Contact" title="Have a good problem to solve?">
              Email is the best way to reach me.
            </SectionHead>
            <Reveal>
              <a className="wk-email" href={`mailto:${profile.email}`}><Mail size={22} aria-hidden="true" /><span>{profile.email}</span><ArrowUpRight size={26} aria-hidden="true" /></a>
              <nav className="wk-socials" aria-label="Social profiles">
                <a href={profile.githubUrl} target="_blank" rel="noreferrer"><Github size={16} aria-hidden="true" /> GitHub</a>
                <a href={profile.linkedinUrl} target="_blank" rel="noreferrer"><Linkedin size={16} aria-hidden="true" /> LinkedIn</a>
                <a href={profile.xUrl} target="_blank" rel="noreferrer"><span className="wk-x" aria-hidden="true">X</span> X</a>
                <a href={profile.resumeUrl} target="_blank" rel="noreferrer">Résumé (PDF) <ArrowUpRight size={14} aria-hidden="true" /></a>
              </nav>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="wk-footer">
        <div className="wk-wrap">
          <span>{profile.name} · © 2026</span>
          <span className="wk-footer-note">Built with Next.js and TypeScript.</span>
          <a className="wk-desktop-only" href="/?mode=os" aria-label="Launch the desktop OS version of this site">Launch the desktop OS <ArrowUpRight size={13} aria-hidden="true" /></a>
        </div>
      </footer>
    </div>
  );
}
