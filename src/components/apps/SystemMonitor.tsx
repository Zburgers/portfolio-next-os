'use client';

import { useEffect, useState } from 'react';
import { Activity, Gauge } from 'lucide-react';
import { useDesktop } from '@/context/DesktopContext';
import { useActivity } from '@/hooks/useActivity';
import type { ActivityRepo } from '@/lib/activity-types';
import ProcessesPanel from '@/components/monitor/ProcessesPanel';
import ResourcesPanel from '@/components/monitor/ResourcesPanel';
import JournalPanel from '@/components/monitor/JournalPanel';

const tabs = ['processes', 'resources', 'journal'] as const;
type Tab = (typeof tabs)[number];
const labels: Record<Tab, string> = { processes: 'Processes', resources: 'Resources', journal: 'Journal' };

export default function SystemMonitor() {
  const { openWindow } = useDesktop();
  const { data, loading } = useActivity();
  const [tab, setTab] = useState<Tab>('processes');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(t);
  }, []);

  const browse = (repo: ActivityRepo) =>
    openWindow('code-editor', `${repo.name} · Source`, { githubUrl: repo.url, projectName: repo.name });

  const stale = data?.stale ?? false;
  const status = loading ? 'connecting' : !data ? 'unreachable' : stale ? 'offline snapshot' : 'live';

  return (
    <div className="mon-root">
      <header className="mon-head">
        <div className="mon-title">
          <Gauge size={16} aria-hidden />
          <h1>Live telemetry</h1>
          <span className="mon-dim">Zburgers on GitHub</span>
        </div>
        <span className={`mon-badge mon-badge-${loading ? 'wait' : stale || !data ? 'stale' : 'live'}`}>
          <span className="mon-dot" aria-hidden />{status}
        </span>
      </header>

      <div className="mon-tabs" role="tablist" aria-label="System Monitor sections">
        {tabs.map((t) => (
          <button key={t} id={`mon-tab-${t}`} role="tab" type="button" aria-selected={tab === t} aria-controls="mon-panel"
            tabIndex={tab === t ? 0 : -1} onClick={() => setTab(t)}
            onKeyDown={(e) => {
              if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
              e.preventDefault();
              const next = tabs[(tabs.indexOf(t) + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
              setTab(next);
              document.getElementById(`mon-tab-${next}`)?.focus();
            }}>
            {t === 'processes' ? <Activity size={13} aria-hidden /> : null}{labels[t]}
          </button>
        ))}
      </div>

      <main className="mon-body" id="mon-panel" role="tabpanel" aria-labelledby={`mon-tab-${tab}`}>
        {loading ? <div className="mon-empty">Connecting to GitHub...</div>
          : !data ? <div className="mon-empty">Could not reach the activity API. The browser panel still works under Resources.</div>
          : null}
        {tab === 'processes' && data && <ProcessesPanel repos={data.repos} stale={stale} now={now} onBrowse={browse} />}
        {tab === 'resources' && <ResourcesPanel data={data} />}
        {tab === 'journal' && data && <JournalPanel events={data.events} />}
      </main>
    </div>
  );
}
