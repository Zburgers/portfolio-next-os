import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { profile } from "@/lib/profile";
import { siteHost, siteUrl } from "@/lib/site";
import "./globals.css";
import "@/styles/terminal.css";
import "@/styles/motion.css";
import "@/styles/monitor.css";
import "@/styles/palette.css";
import "@/styles/brand.css";
import "@/styles/home-hero.css";
import "@/styles/home-story.css";
import "@/styles/home-sections.css";
import "@/styles/home-terminal.css";
import "@/styles/resume.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

/* Brand face: one grotesque across its width axis (body at 100, display expanded).
   IBM Plex Mono is shared with the /os desktop and carries all data on the brand pages. */
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"], display: "swap" });

/* Night run is opt-in and remembered; set it before first paint so the page never flashes. */
const themeBoot = `try{if(localStorage.getItem("nx-theme")==="night")document.documentElement.dataset.nxTheme="night"}catch(e){}`;

const siteTitle = `${profile.name} · ${profile.title}`;
const description = `${profile.name} is a ${profile.title} in ${profile.location}. ${profile.summary}`;
const socialImage = new URL('/opengraph-image', siteUrl).toString();
const socialAlt = `I build the parts that keep working. ${profile.name}, full-stack, systems & AI engineer. ${siteHost}`;

export const metadata: Metadata = {
  title: {
    default: siteTitle,
    template: "%s | Nakshatra Kundlas",
  },
  description,
  metadataBase: new URL(siteUrl),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Nakshatra Kundlas",
    title: siteTitle,
    description,
    images: [{ url: socialImage, width: 1200, height: 630, alt: socialAlt }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description,
    images: [{ url: socialImage, alt: socialAlt }],
  },
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable} ${archivo.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
