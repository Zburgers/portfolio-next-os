'use client';

import { useEffect, useRef, useState } from 'react';
import { MotionConfig, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUp, ArrowUpRight, Check, Copy } from 'lucide-react';
import { Mark } from '@/components/brand/Mark';
import { profile } from '@/lib/profile';
import { siteHost } from '@/lib/site';
import { SectionHead } from './ui/SectionHead';
import { Reveal } from './story/Reveal';
import { useReducedMotionSafe } from './story/hooks';

const LINKS = [
  { label: 'GitHub', href: profile.githubUrl, external: true },
  { label: 'LinkedIn', href: profile.linkedinUrl, external: true },
  { label: 'X', href: profile.xUrl, external: true },
  { label: 'Blog', href: profile.blogUrl, external: true },
  { label: 'Résumé', href: '/resume', external: false },
];

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

function CopyEmail() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onCopy = async () => {
    const ok = await copyText(profile.email);
    setState(ok ? 'copied' : 'failed');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2400);
  };

  return (
    <div className="nx-contact__email">
      <a className="nx-display nx-contact__mail" href={`mailto:${profile.email}`}>
        {profile.email}
      </a>
      <button type="button" className="nx-btn nx-btn--primary nx-contact__copy" onClick={onCopy} data-state={state}>
        {state === 'copied' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
        <span>{state === 'copied' ? 'Copied ✓' : 'Copy email'}</span>
      </button>
      <span className="nx-sr" role="status" aria-live="polite">
        {state === 'copied' ? 'Email address copied to clipboard.' : state === 'failed' ? 'Could not copy. Use the email link instead.' : ''}
      </span>
    </div>
  );
}

function Signature() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], ['6%', '-10%']);
  const phrase = (
    <span className="nx-sig__phrase">
      built by naki
      <Mark size={48} className="nx-sig__mark" />
    </span>
  );
  return (
    <div className="nx-sig" ref={ref} aria-hidden="true">
      <motion.div className="nx-sig__drift" style={{ x: reduce ? 0 : x }}>
        <div className="nx-sig__track">
          {phrase}
          {phrase}
          {phrase}
          {phrase}
        </div>
      </motion.div>
    </div>
  );
}

export default function Contact() {
  return (
    <MotionConfig reducedMotion="user">
      <footer className="nx-footer">
        <section id="contact" className="nx-section nx-contact" aria-labelledby="contact-title">
          <div className="nx-wrap">
            <Reveal>
              <SectionHead
                label="Contact"
                title={
                  <>
                    Have a hard problem? <em>Let’s talk.</em>
                  </>
                }
                titleId="contact-title"
              />
            </Reveal>

            <div className="nx-contact__grid">
              <Reveal className="nx-contact__lead" delay={0.08}>
                <p className="nx-lede">
                  Backend, reliability, local-first or applied AI. If it has to keep working, send it over.
                </p>
                <CopyEmail />
              </Reveal>

              <Reveal className="nx-contact__elsewhere" delay={0.16}>
                <h3 className="nx-label">Elsewhere</h3>
                <ul className="nx-contact__links nx-bars">
                  {LINKS.map((l) => (
                    <li key={l.label}>
                      <a href={l.href} {...(l.external ? { target: '_blank', rel: 'noreferrer' } : {})} className="nx-contact__link">
                        <span>{l.label}</span>
                        <ArrowUpRight size={16} aria-hidden="true" />
                        {l.external ? <span className="nx-sr"> (opens in a new tab)</span> : null}
                      </a>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </section>

        <Signature />

        <div className="nx-wrap">
          <hr className="nx-perf" />
        </div>
        <div className="nx-wrap nx-footer__bar">
          <p className="nx-footer__legal">
            <span>© 2026 {profile.name}</span>
            <span className="nx-footer__dot" aria-hidden="true">
              ·
            </span>
            <span>{siteHost}</span>
          </p>
          <a className="nx-footer__startx" href="/os?mode=os">
            <span className="nx-footer__prompt" aria-hidden="true">
              $
            </span>
            <span className="nx-footer__cmd">startx</span>
            <span className="nx-footer__hint">there’s a desktop OS hiding in here</span>
            <span className="nx-footer__caret" aria-hidden="true" />
          </a>
          <a className="nx-footer__top" href="#top">
            Back to top <ArrowUp size={13} aria-hidden="true" />
          </a>
        </div>
      </footer>
    </MotionConfig>
  );
}
