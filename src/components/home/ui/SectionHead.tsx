import type { ReactNode } from 'react';
import { ScrambleText } from './ScrambleText';

/** Every chapter on the homepage opens with this. Keep the rhythm identical across sections. */
export function SectionHead({
  index,
  label,
  title,
  kicker,
  titleId,
}: {
  /** Two-digit chapter number, e.g. "02". */
  index: string;
  /** Short mono label, e.g. "Selected work". */
  label: string;
  /** Serif headline; wrap one word in <em> for the amber italic accent. */
  title: ReactNode;
  kicker?: ReactNode;
  titleId?: string;
}) {
  return (
    <header className="nx-head">
      <div className="nx-head__meta nx-label">
        <span className="nx-head__index">{index}</span>
        <ScrambleText text={label} />
        <span className="nx-head__rule" aria-hidden="true" />
      </div>
      <h2 className="nx-head__title nx-display" id={titleId}>
        {title}
      </h2>
      {kicker ? <p className="nx-head__kicker">{kicker}</p> : null}
    </header>
  );
}
