export interface FuzzyResult { score: number; indices: number[] }

/** Subsequence fuzzy match. Rewards consecutive runs, word starts and early matches. */
export function fuzzyMatch(query: string, text: string): FuzzyResult | null {
  const q = query.toLowerCase().replace(/\s+/g, '');
  if (!q) return { score: 0, indices: [] };
  const t = text.toLowerCase();
  const direct = t.indexOf(q);
  if (direct >= 0) {
    const atWord = direct === 0 || /[\s\-_·/.]/.test(t[direct - 1]);
    return { score: 100 + q.length * 4 + (atWord ? 30 : 0) - direct, indices: Array.from({ length: q.length }, (_, i) => direct + i) };
  }
  const indices: number[] = [];
  let score = 0, prev = -2, ti = 0;
  for (const ch of q) {
    const found = t.indexOf(ch, ti);
    if (found < 0) return null;
    score += 1;
    if (found === prev + 1) score += 5;
    if (found === 0 || /[\s\-_·/.]/.test(t[found - 1])) score += 4;
    score -= Math.min(found - ti, 6) * 0.3;
    indices.push(found);
    prev = found; ti = found + 1;
  }
  return { score, indices };
}
