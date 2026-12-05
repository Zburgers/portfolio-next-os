/* Typographic stand-in for projects without a screenshot: a deterministic ASCII dither
   field seeded from the project name, with the name set over it. No randomness at render
   time, so server and client markup match. */

const RAMP = ' .·:-=+*#%@';
const COLS = 72;
const ROWS = 26;

function seedFrom(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let s = seed || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

function field(name: string) {
  const rand = rng(seedFrom(name));
  // A few soft "nodes" give each project its own topology-like density map.
  const nodes = Array.from({ length: 4 }, () => ({ x: rand() * COLS, y: rand() * ROWS, r: 6 + rand() * 14 }));
  const phase = rand() * 2;
  const lines: string[] = [];
  for (let y = 0; y < ROWS; y++) {
    let line = '';
    for (let x = 0; x < COLS; x++) {
      // Triangle wave (plain arithmetic, so every JS engine renders identical glyphs).
      const t = (x * 0.07 + y * 0.12 + phase) % 2;
      let v = 0.1 + 0.16 * Math.abs(t - 1);
      for (const n of nodes) {
        const dx = (x - n.x) * 0.5;
        const dy = y - n.y;
        v += Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / n.r) * 0.55;
      }
      // Ordered-dither threshold so the field reads as print, not noise.
      const bayer = (((x & 1) ^ (y & 1)) * 2 + (y & 1)) / 4 - 0.375;
      const level = Math.max(0, Math.min(RAMP.length - 1, Math.round((v + bayer * 0.18) * (RAMP.length - 1))));
      line += RAMP[level];
    }
    lines.push(line);
  }
  return lines.join('\n');
}

export function AsciiPlaceholder({
  name,
  caption,
  className,
  aspect = 16 / 10,
}: {
  name: string;
  caption?: string;
  className?: string;
  aspect?: number;
}) {
  return (
    <div className={['nx-ascii-ph', className].filter(Boolean).join(' ')} style={{ aspectRatio: String(aspect) }} role="img" aria-label={`${name}, no screenshot yet`}>
      <pre className="nx-ascii-ph__field" aria-hidden="true" suppressHydrationWarning>
        {field(name)}
      </pre>
      <div className="nx-ascii-ph__label" aria-hidden="true">
        <span className="nx-ascii-ph__name">{name}</span>
        {caption ? <span className="nx-label">{caption}</span> : null}
      </div>
    </div>
  );
}
