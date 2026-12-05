'use client';

import Link from 'next/link';
import { ArrowLeft, Download, Printer } from 'lucide-react';
import { Wordmark } from '@/components/brand/Mark';
import { profile } from '@/lib/profile';

export function ResumeBar() {
  return (
    <header className="rs-bar" data-noprint>
      <div className="rs-bar__in">
        <Link href="/" className="rs-bar__brand" aria-label="naki, home">
          <Wordmark />
        </Link>
        <nav className="rs-bar__nav" aria-label="Résumé actions">
          <Link href="/" className="nx-btn rs-bar__btn rs-bar__home" aria-label="Home">
            <ArrowLeft size={15} aria-hidden /> <span>Home</span>
          </Link>
          <a href={profile.resumeUrl} download className="nx-btn nx-btn--primary rs-bar__btn rs-bar__dl" aria-label="Download PDF">
            <Download size={15} aria-hidden /> <span>Download PDF</span>
          </a>
          <button type="button" className="nx-btn rs-bar__btn rs-bar__print" onClick={() => window.print()} aria-label="Print">
            <Printer size={15} aria-hidden /> <span>Print</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
