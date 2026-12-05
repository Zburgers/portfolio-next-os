import type { Metadata } from 'next';
import { ResumeBar } from '@/components/resume/ResumeBar';
import { ResumeDocument } from '@/components/resume/ResumeDocument';
import { ResumeReveal } from '@/components/resume/ResumeReveal';
import { personJsonLd } from '@/components/resume/data';
import { profile } from '@/lib/profile';

const description = `${profile.name}, ${profile.title}. Experience, projects, skills, education and certifications. ${profile.summary}`;

export const metadata: Metadata = {
  title: 'Résumé',
  description,
  alternates: { canonical: '/resume' },
  openGraph: { title: `${profile.name} · Résumé`, description, type: 'profile' },
};

export default function ResumePage() {
  return (
    <div className="nx nx-root nx-resume">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c') }} />
      <ResumeBar />
      <main className="rs-main nx-wrap">
        <ResumeDocument />
      </main>
      <ResumeReveal />
    </div>
  );
}
