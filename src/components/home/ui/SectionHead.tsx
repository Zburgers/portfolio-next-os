import type { ReactNode } from 'react';
import { ScrambleText } from './ScrambleText';

/** Every chapter on the homepage opens with this. Keep the rhythm identical across sections. */
export function SectionHead({
  label,
  title,
  kicker,
  titleId,
}: {
  /** Short mono label, e.g. "Selected work". */
  label: string;
  /** Display headline; wrap one word in <em> to print it in the red ribbon. */
  title: ReactNode;
  kicker?: ReactNode;
  titleId?: string;
}) {
  return (
    <header className="nx-head">
      <div className="nx-head__meta nx-label">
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
