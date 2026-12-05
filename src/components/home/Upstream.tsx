'use client';

import { motion } from 'framer-motion';
import { useReducedMotionSafe } from './story/hooks';
import { ArrowUpRight } from 'lucide-react';
import { profile } from '@/lib/profile';
import { SectionHead } from './ui/SectionHead';
import { ScrambleText } from './ui/ScrambleText';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Stepped easing: the print head advances in jumps, not glides. */
const lineFeed = (t: number) => Math.floor(t * 4) / 4;

function fmtDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** "fix(apple): preflight XML" -> { prefix: "fix(apple):", rest: "preflight XML" } */
function splitTitle(title: string) {
  const m = title.match(/^([a-z]+(?:\([^)]+\))?!?:)\s+(.*)$/);
  return m ? { prefix: m[1], rest: m[2] } : { prefix: null, rest: title };
}

export default function Upstream() {
  const reduce = useReducedMotionSafe();
  const prs = profile.upstream;

  const byRepo = new Map<string, number>();
  for (const pr of prs) byRepo.set(pr.repo, (byRepo.get(pr.repo) ?? 0) + 1);
  const repos = [...byRepo.entries()].sort((a, b) => b[1] - a[1]);

  const oss = profile.experience.find((e) => e.organization === 'GitHub');

  return (
    <section id="open-source" className="nx-section" aria-labelledby="open-source-title">
      <div className="nx-wrap">
        <SectionHead
          label="Open source"
          title={
            <>
              Fixes that landed <em>upstream</em>.
            </>
          }
          kicker={oss?.highlights[0]}
          titleId="open-source-title"
        />

        <div className="nx-up">
          <div className="nx-up__lead">
            <p className="nx-up__count" aria-label={`${prs.length} merged upstream pull requests`}>
              <ScrambleText text={String(prs.length)} duration={1100} />
            </p>
            <p className="nx-up__caption">merged upstream pull requests</p>

            <ul className="nx-up__orgs" aria-label="Repositories merged into">
              {repos.map(([repo, n]) => (
                <li key={repo}>
                  <span className="nx-up__org">{repo}</span>
                  <span className="nx-up__rule" aria-hidden="true" />
                  <span className="nx-up__n">×{n}</span>
                </li>
              ))}
            </ul>

            {oss ? (
              <aside className="nx-up__note" aria-label="Other open-source work">
                <p className="nx-label">Elsewhere in the open</p>
                <p className="nx-body">{oss.summary}</p>
                {oss.highlights[1] ? <p className="nx-body">{oss.highlights[1]}</p> : null}
                <a className="nx-link nx-up__all" href={profile.githubUrl} target="_blank" rel="noopener noreferrer">
                  github.com/{profile.githubUrl.split('/').pop()}
                </a>
              </aside>
            ) : null}
          </div>

          <ol className="nx-up__list nx-bars" aria-label="Merged pull requests, newest first">
            {prs.map((pr, i) => {
              const { prefix, rest } = splitTitle(pr.title);
              return (
                <motion.li
                  key={pr.url}
                  initial={reduce ? false : { opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                  transition={{ duration: 0.3, delay: Math.min(i, 4) * 0.06, ease: lineFeed }}
                >
                  <a className="nx-up__card" href={pr.url} target="_blank" rel="noopener noreferrer">
                    <span className="nx-up__hunk">
                      <span className="nx-up__repo">{pr.repo}</span>
                      <span className="nx-up__num">#{pr.number}</span>
                    </span>
                    <ArrowUpRight className="nx-up__arrow" size={16} strokeWidth={1.5} aria-hidden="true" />
                    <span className="nx-up__title">
                      {prefix ? <span className="nx-up__prefix">{prefix}</span> : null}
                      {rest}
                    </span>
                    <span className="nx-up__foot">
                      <span className="nx-up__badge">merged</span>
                      <time dateTime={pr.merged}>{fmtDate(pr.merged)}</time>
                      <span className="nx-sr">, opens pull request on GitHub</span>
                    </span>
                  </a>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
