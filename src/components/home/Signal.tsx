'use client';

import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { profile } from '@/lib/profile';
import { useActivity } from '@/hooks/useActivity';
import { SectionHead } from './ui/SectionHead';
import { Heatmap } from './sections/Heatmap';
import { TailFeed } from './sections/TailFeed';
import { clock, relTime } from './sections/signal-utils';

export default function Signal() {
  const { data, loading } = useActivity();
  const reduce = useReducedMotion();
  const offline = !loading && !data;
  const stale = !!data?.stale;
  const live = !!data && !stale;

  const recent = useMemo(
    () => [...(data?.repos ?? [])].sort((a, b) => +new Date(b.pushedAt) - +new Date(a.pushedAt)).slice(0, 4),
    [data],
  );
  const home = data?.repos[0]?.fullName.split('/')[0] ?? profile.githubUrl.split('/').pop();

  return (
    <section id="signal" className="nx-section" aria-labelledby="signal-title">
      <div className="nx-wrap">
        <SectionHead
          label="Live signal"
          title={
            <>
              Shipping, <em>live</em>.
            </>
          }
          kicker="Public GitHub activity for the last 30 days, pulled from the API when you open the page. Public repositories only."
          titleId="signal-title"
        />

        <div className="nx-sg">
          <div className="nx-sg__panel nx-sg__panel--heat">
            <div className="nx-sg__bar">
              <span className="nx-sg__cmd">
                <span aria-hidden="true">$ </span>gh activity --days 30
              </span>
              <span className="nx-sg__status" role="status">
                {loading ? (
                  <>
                    <i className="nx-sg__off" aria-hidden="true" /> syncing…
                  </>
                ) : live ? (
                  <>
                    <i className="nx-live" aria-hidden="true" /> live
                    <span className="nx-sg__sync"> · synced {clock(data!.fetchedAt)}</span>
                  </>
                ) : (
                  <>
                    <i className="nx-sg__off" aria-hidden="true" /> {offline ? 'offline' : 'cached'}
                    {data ? <span className="nx-sg__sync"> · snapshot {clock(data.fetchedAt)}</span> : null}
                  </>
                )}
              </span>
            </div>
            {stale || offline ? (
              <p className="nx-sg__note">
                {offline
                  ? 'The activity API did not respond, so nothing is shown rather than anything made up.'
                  : 'GitHub was unreachable or rate-limited. This is the last cached snapshot, not live data.'}
              </p>
            ) : null}
            <Heatmap daily={data?.daily ?? null} loading={loading} stale={stale} />
          </div>

          <div className="nx-sg__split">
            <div className="nx-sg__panel nx-sg__panel--feed">
              <div className="nx-sg__bar">
                <span className="nx-sg__cmd">
                  <span aria-hidden="true">$ </span>tail -f github/events
                </span>
              </div>
              <TailFeed events={data?.events ?? null} loading={loading} home={home} />
            </div>

            <div className="nx-st">
              <h3 className="nx-st__title nx-label">Public numbers · checked 5 Dec 2026</h3>
              <dl className="nx-st__list">
                {profile.stats.map((s) => (
                  <div key={s.label} className="nx-st__item">
                    <dt>{s.label}</dt>
                    <dd>{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="nx-rp">
            <h3 className="nx-rp__title nx-label">Recently pushed</h3>
            <ul className="nx-rp__list" aria-busy={loading}>
              {loading || !recent.length
                ? Array.from({ length: 4 }, (_, i) => (
                    <li key={i} className="nx-rp__card nx-rp__card--sk" aria-hidden="true">
                      <span className="nx-sk-bar" style={{ width: '55%', height: 16 }} />
                      <span className="nx-sk-bar" style={{ width: '30%' }} />
                      <span className="nx-sk-bar" style={{ width: '90%' }} />
                      <span className="nx-sk-bar" style={{ width: '65%' }} />
                    </li>
                  ))
                : recent.map((r, i) => (
                    <motion.li
                      key={r.fullName}
                      initial={reduce ? false : { opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                      transition={{ duration: 0.3, delay: i * 0.06, ease: (t: number) => Math.floor(t * 4) / 4 }}
                    >
                      <a className="nx-rp__card" href={r.url} target="_blank" rel="noopener noreferrer">
                        <span className="nx-rp__top">
                          <span className="nx-rp__name">{r.name}</span>
                          <ArrowUpRight className="nx-rp__arrow" size={16} strokeWidth={1.5} aria-hidden="true" />
                        </span>
                        <span className="nx-rp__meta">
                          {r.language ? (
                            <>
                              <i aria-hidden="true" /> {r.language}
                            </>
                          ) : (
                            'repository'
                          )}
                        </span>
                        <span className="nx-rp__desc">{r.description ?? 'No description yet.'}</span>
                        <span className="nx-rp__push">pushed {relTime(r.pushedAt)}</span>
                      </a>
                    </motion.li>
                  ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
