import { profile } from '@/lib/profile';
import { projects } from '@/lib/projects';

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://portfolio-next-os.vercel.app';

/** "https://www.github.com/Zburgers/" -> "github.com/Zburgers" */
export function readableUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
}

export interface ContactLink {
  label: string;
  href: string;
  text: string;
}

export const contactLinks: ContactLink[] = [
  { label: 'Portfolio', href: SITE_URL, text: readableUrl(SITE_URL) },
  { label: 'GitHub', href: profile.githubUrl, text: readableUrl(profile.githubUrl) },
  { label: 'LinkedIn', href: profile.linkedinUrl, text: readableUrl(profile.linkedinUrl) },
  { label: 'X', href: profile.xUrl, text: readableUrl(profile.xUrl) },
  { label: 'Blog', href: profile.blogUrl, text: readableUrl(profile.blogUrl) },
];

export interface ProjectLink {
  label: string;
  href: string;
  text: string;
}

/** Live / repo links from projects.ts, matched by `name`. */
export function linksFor(name: string): ProjectLink[] {
  const p = projects.find((x) => x.name === name);
  if (!p) return [];
  const out: ProjectLink[] = [];
  if (p.liveUrl) out.push({ label: 'Live', href: p.liveUrl, text: readableUrl(p.liveUrl) });
  if (p.githubUrl) out.push({ label: 'Source', href: p.githubUrl, text: readableUrl(p.githubUrl) });
  return out;
}

/** The four certifications on the résumé, in résumé order. */
const CERT_ORDER = ['5-Day AI Agents Intensive', 'OpenAPI Fundamentals', 'Elements of AI', 'Prompt Design in Vertex AI'];
export const resumeCertifications = CERT_ORDER.map((needle) => profile.certifications.find((c) => c.name.startsWith(needle))).filter(
  (c): c is (typeof profile.certifications)[number] => Boolean(c),
);

/** Upstream open-source summary derived from profile.upstream. */
export const upstreamSummary = (() => {
  const repos = Array.from(new Set(profile.upstream.map((u) => u.repo)));
  return { count: profile.upstream.length, repos };
})();

export const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.title,
  url: SITE_URL,
  sameAs: [profile.githubUrl, profile.linkedinUrl, profile.xUrl, profile.blogUrl],
  alumniOf: { '@type': 'CollegeOrUniversity', name: profile.education.institution },
  knowsAbout: Array.from(new Set(profile.skills.flatMap((g) => g.items))),
};
