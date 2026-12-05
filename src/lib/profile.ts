export const profile = {
  name: 'Nakshatra Kundlas',
  initials: 'NK',
  title: 'Full-Stack, Systems & AI Engineer',
  location: 'Delhi NCR, India',
  summary:
    'I ship backend systems, local-first software, and applied AI tools — then test what happens when production gets weird.',
  focus: ['Backend & reliability', 'Local-first systems', 'Reproducible AI'],
  capabilities: [
    { area: 'Backend', tools: 'FastAPI · Node.js · PostgreSQL · Redis · Celery · Convex' },
    { area: 'Frontend', tools: 'React · Next.js · TypeScript · Tailwind CSS · React Flow' },
    { area: 'AI and data', tools: 'PyTorch · TensorFlow · Hugging Face · scikit-learn · Vertex AI' },
    { area: 'Systems', tools: 'Linux · Docker · Tauri · QEMU/KVM · GitHub Actions · Tailscale' },
    { area: 'Quality', tools: 'pytest · Playwright · Security testing · Observability · Release verification' },
  ],
  avatarUrl: 'https://avatars.githubusercontent.com/u/95270855?v=4',
  email: 'ekagra7865@gmail.com',
  githubUrl: 'https://github.com/Zburgers',
  linkedinUrl: 'https://www.linkedin.com/in/nakshatrakundlas/',
  xUrl: 'https://x.com/_nx8i_',
  resumeUrl: '/resume.pdf',
  education: {
    degree: 'Bachelor of Technology in Artificial Intelligence and Data Science',
    institution: 'Shiv Nadar University, Chennai',
    years: '2022–2026',
  },
  experience: [
    {
      role: 'Backend and Systems Engineer',
      organization: 'Analytics Depot',
      type: 'Freelance · Remote, New York',
      period: 'Apr 2026 — Present',
      summary:
        'Production backend, reliability, and AI analytics work across ingestion, connectors, scheduled jobs, observability, and release verification.',
    },
    {
      role: 'Software Engineering Intern',
      organization: 'Seven Oceans Holdings',
      type: 'Remote, Singapore',
      period: 'Jan 2026 — May 2026',
      summary:
        'Built a support and CRM platform with React, FastAPI, and PostgreSQL, including AI-assisted routing and resilient background workflows.',
    },
    {
      role: 'Open Source Contributor and Maintainer',
      organization: 'GitHub',
      type: 'Public projects and upstream work',
      period: '2025 — Present',
      summary:
        'Merged upstream pull requests into Tracer Cloud/OpenSRE, Pulse, and REA — from file-sync telemetry and Snowflake evidence to Apple plist decoding.',
    },
  ],
  /** Public numbers, re-checked against GitHub on 2026-12-05. */
  stats: [
    { label: 'GitHub contributions in 2026', value: '4,900+' },
    { label: 'Merged upstream PRs', value: '8+' },
    { label: 'Public repositories', value: '80+' },
    { label: 'Homelab uptime target', value: '24/7' },
  ],
  /** Merged, public pull requests to projects outside Zburgers/*. */
  upstream: [
    { repo: 'morluto/rea', number: 2161, title: 'fix(apple): preflight XML plist nesting before keyed archive decoding', merged: '2026-10-12', url: 'https://github.com/morluto/rea/pull/2161' },
    { repo: 'Tracer-Cloud/opensre', number: 5646, title: 'feat(snowflake): make query history citeable evidence', merged: '2026-08-24', url: 'https://github.com/Tracer-Cloud/opensre/pull/5646' },
    { repo: 'Tracer-Cloud/opensre', number: 5644, title: 'refactor(session-goal): rename continuation prompt helper', merged: '2026-08-24', url: 'https://github.com/Tracer-Cloud/opensre/pull/5644' },
    { repo: 'Tracer-Cloud/opensre', number: 4569, title: 'Report bytes transferred alongside file counts in SyncReport', merged: '2026-07-30', url: 'https://github.com/Tracer-Cloud/opensre/pull/4569' },
    { repo: 'Tracer-Cloud/opensre', number: 4501, title: 'refactor(vercel): use HTTPStatus in client', merged: '2026-07-29', url: 'https://github.com/Tracer-Cloud/opensre/pull/4501' },
    { repo: 'Tracer-Cloud/opensre', number: 4500, title: 'refactor(aws): use HTTPStatus in Lambda client', merged: '2026-07-29', url: 'https://github.com/Tracer-Cloud/opensre/pull/4500' },
    { repo: 'Tracer-Cloud/opensre', number: 4493, title: 'refactor(codex): use HTTPStatus in OAuth flow', merged: '2026-07-29', url: 'https://github.com/Tracer-Cloud/opensre/pull/4493' },
  ],
  certifications: [
    { name: 'Elements of AI: Introduction to AI', issuer: 'University of Helsinki', date: 'Feb 2026' },
    { name: 'OpenAPI Fundamentals (LFEL1011)', issuer: 'The Linux Foundation', date: 'Jan 2026' },
    { name: '5-Day AI Agents Intensive', issuer: 'Google × Kaggle', date: 'Dec 2025' },
    { name: 'Prompt Design in Vertex AI', issuer: 'Google', date: 'Dec 2025' },
    { name: 'Machine Learning with Python', issuer: 'freeCodeCamp', date: 'Dec 2025' },
    { name: 'PyTorch and Deep Learning for Decision Makers (LFS116)', issuer: 'The Linux Foundation', date: 'Dec 2025' },
  ],
  /** Short, true, present-tense lines for "now" surfaces (neofetch, status bars, hero tickers). */
  now: [
    'Shipping backend + reliability work at Analytics Depot',
    'Building Crip Wallet — bounded financial authority for AI agents',
    'Running OpenIQ — reproducible, open psychometrics research',
    'Keeping a bare-metal homelab up 24/7',
  ],
  languages: ['Python', 'TypeScript', 'Rust', 'Java', 'C/C++', 'SQL'],
  shell: 'zsh',
  editor: 'neovim + VS Code',
  distro: 'Fedora Linux',
} as const;
