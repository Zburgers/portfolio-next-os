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
  blogUrl: 'https://blog.builtbynaki.tech',
  brandDomain: 'builtbynaki.tech',
  handle: 'naki',
  education: {
    degree: 'Bachelor of Technology in Artificial Intelligence and Data Science',
    institution: 'Shiv Nadar University, Chennai',
    years: '2022–2026',
  },
  /** Mirrors the latest résumé (Dec 2026). Newest first. `highlights` are résumé-grade bullets. */
  experience: [
    {
      role: 'Professional Consultant',
      organization: 'Seven Oceans Holdings',
      type: 'Freelance · Remote',
      period: 'Oct 2026 — Present',
      summary:
        'Migrating legacy PHP internal applications to React and Express while preserving established business workflows.',
      highlights: [
        'Migrating legacy PHP internal applications to React and Express while preserving established business workflows.',
        'Refining internal interfaces and workflows from direct user feedback — layout, navigation and interaction.',
      ],
      stack: ['React', 'Express', 'TypeScript', 'PHP'],
    },
    {
      role: 'Backend and Systems Engineer',
      organization: 'Analytics Depot',
      type: 'Freelance · Remote, New York',
      period: 'Apr 2026 — Present',
      summary:
        'Backend, reliability and AI-analytics work across Analytics Depot and Social Guap: sandbox workers, tenant isolation, document ingestion and creator analytics.',
      highlights: [
        'Reduced sandbox-worker memory 56% by replacing large IPC payloads with bounded manifests.',
        'Cut median persistent-call latency from 3,459 ms to 2.8 ms in isolated benchmarks.',
        'Corrected LLM-generated chart calculations; grounded answers in execution-backed results and independent pandas checks.',
        'Restored PDF/PPT upload-to-chat with text-first extraction, OCR fallback and normalized document state.',
        'Hardened tenant isolation, scheduled delivery and sandbox execution with authorization checks, idempotency and bounded workers.',
        'Social Guap: built YouTube OAuth connections and audience insights with encrypted tokens, channel-ownership checks and creator-controlled visibility.',
      ],
      stack: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'pandas', 'LLMs'],
    },
    {
      role: 'Software Engineering Intern',
      organization: 'Seven Oceans Holdings',
      type: 'Remote, Singapore',
      period: 'Jan 2026 — May 2026',
      summary:
        'Built and deployed a React/TypeScript + FastAPI/PostgreSQL support CRM for voyage operations, replacing legacy ticket workflows.',
      highlights: [
        'Built and deployed a React/TypeScript and FastAPI/PostgreSQL support CRM for voyage operations, replacing legacy ticket workflows.',
        'Implemented AI-assisted request routing and vendor workflows, using Redis/ARQ workers for long-running tasks.',
      ],
      stack: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Redis'],
    },
    {
      role: 'Professional Consultant',
      organization: 'SUPR India',
      type: 'Freelance · Remote, Delhi',
      period: 'Dec 2025 — Mar 2026',
      summary:
        'Built a KPI dashboard with daily ETL across Google Ads, GA4, Meta Ads and Shopify for a women’s protein e-commerce brand.',
      highlights: [
        'Built and deployed a TypeScript/Express KPI dashboard with daily ETL consolidating Google Ads, GA4, Meta Ads and Shopify insights.',
        'Integrated PostgreSQL/Redis sync and a WhatsApp KPI bot for sales, revenue and orders; built n8n outreach and support workflows.',
      ],
      stack: ['TypeScript', 'Express', 'PostgreSQL', 'Redis', 'n8n'],
    },
    {
      role: 'Open Source Contributor and Maintainer',
      organization: 'GitHub',
      type: 'Upstream work and public projects',
      period: '2025 — Present',
      summary:
        'Pull requests and issue work across OpenSRE, Pulse Analytics, REA, T3 Code, OpenCode and the Cursor and Codex model catalog.',
      highlights: [
        'Merged upstream fixes into Tracer Cloud/OpenSRE and REA.',
        'Shipped Snowflake evidence mapping, file-sync telemetry, Discord privacy controls and XML parser guards.',
      ],
      stack: ['Python', 'TypeScript', 'Go'],
    },
  ],
  /** Skill groups exactly as on the résumé (Dec 2026). */
  skills: [
    { group: 'Languages & development', items: ['Python', 'TypeScript', 'JavaScript', 'Go', 'Rust', 'SQL', 'React', 'Next.js', 'FastAPI', 'Node.js/Express', 'Tauri'] },
    { group: 'AI & data', items: ['Machine learning', 'Deep learning', 'Reinforcement learning', 'Fine-tuning & evaluation', 'RAG', 'Vector databases', 'Knowledge graphs', 'Local LLMs', 'PyTorch', 'pandas'] },
    { group: 'Databases & cloud', items: ['PostgreSQL', 'MongoDB', 'Redis', 'Convex', 'AWS', 'Google Cloud', 'Azure', 'Docker', 'Self-hosted infrastructure'] },
    { group: 'Systems & delivery', items: ['Linux administration', 'QEMU/KVM', 'GitHub Actions', 'CI/CD', 'MCP', 'pytest', 'Playwright', 'Observability', 'Tailscale', 'Cloudflare Tunnels'] },
  ],
  /** Résumé project entries with résumé-grade bullets (Dec 2026). `name` matches projects.ts where one exists. */
  resumeProjects: [
    {
      name: 'Homelab',
      title: 'Razor Crest — Self-Hosted Infrastructure',
      stack: ['Linux', 'Docker', 'Coolify', 'GitHub Actions', 'Go', 'MCP'],
      highlights: [
        'Built a bare-metal Linux platform for production websites, databases and automation services using Docker, self-hosted CI runners and custom-domain routing, consolidating hosting and deployment on one server.',
        'Deployed RazorCtl’s private HTTPS MCP endpoint with verified 12-tool discovery; combined typed diagnostics, audit records and one-use owner grants so AI clients can inspect services and request bounded lifecycle actions.',
      ],
    },
    {
      name: 'SandLabX',
      title: 'SandLabX — Browser-Based Network Lab Platform',
      stack: ['Next.js', 'React Flow', 'Node.js', 'QEMU/KVM', 'PostgreSQL', 'Apache Guacamole'],
      highlights: [
        'Built repeatable virtual network labs with QCOW2 copy-on-write disks, visual topology editing and browser VNC/serial consoles, so users can create, start and reset isolated lab environments.',
        'Implemented checksum-verified image imports, atomic publishing and versioned Lab Capsules; validated topology and resource constraints before deployment to reject malformed lab definitions and unsafe disk images.',
      ],
    },
    {
      name: 'VibeVoice',
      title: 'VibeVoice — Private Desktop Speech Transcription',
      stack: ['Rust', 'Tauri', 'TypeScript', 'whisper.cpp', 'GitHub Actions'],
      highlights: [
        'Built on-device dictation with whisper.cpp and focused-application text insertion; shipped native installers for Windows, Linux and macOS without sending recorded audio to a transcription service.',
        'Added verified Windows engine/model downloads, temporary-audio cleanup and atomic opt-in transcript history; preserved previous engine files during updates and supported signed in-app releases.',
      ],
    },
    {
      name: 'FlashRL',
      title: 'FlashRL — Reproducible Reinforcement Learning Benchmark',
      stack: ['Python', 'PyTorch', 'Gymnasium', 'Dueling Double DQN'],
      highlights: [
        'Built a deterministic simulator benchmark with exact frame budgets, resumable experiments and held-out evaluation; trained five seeds for 120,000 frames each and evaluated 500 episodes.',
        'Achieved mean score 301.90 versus 126.18 for random using three-step returns; published per-run data, confidence intervals and a live policy viewer to make the result inspectable and reproducible.',
      ],
    },
  ],
  /** One-line "additional projects" on the résumé. */
  resumeExtras: [
    { name: 'mdview', line: 'Built a Rust/Tauri Markdown reader with sanitized previews, Mermaid diagrams and synchronized split views; automated native release builds for Linux, Windows and macOS.' },
    { name: 'CB Connect', line: 'Built a real-time couples health app with Convex and Clerk; enforced revocable partner permissions and verified webhooks to control access to shared cycle and symptom records.' },
    { name: 'Crip Wallet', line: 'Built a PostgreSQL-backed agent-spending control plane with atomic budget reservations, approval replay protection and transaction reconciliation; verified execution on a local Anvil chain with mock assets.' },
  ],
  /** Headline proof points from production work (résumé, Dec 2026). */
  wins: [
    { value: '56%', label: 'less sandbox-worker memory', context: 'Analytics Depot' },
    { value: '3,459 → 2.8 ms', label: 'median persistent-call latency', context: 'Analytics Depot' },
    { value: '7', label: 'merged upstream pull requests', context: 'OpenSRE · REA' },
    { value: '301.9', label: 'FlashRL mean score vs 126.2 random', context: 'FlashRL' },
  ],
  /** Public numbers, re-checked against GitHub on 2026-12-05. */
  stats: [
    { label: 'GitHub contributions in 2026', value: '4,900+' },
    { label: 'Merged upstream PRs', value: '7' },
    { label: 'Public repositories', value: '82' },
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
    'Migrating legacy PHP apps to React + Express for Seven Oceans',
    'Shipping backend + reliability work at Analytics Depot',
    'Building Crip Wallet — bounded financial authority for AI agents',
    'Running OpenIQ — reproducible, open psychometrics research',
    'Keeping Razor Crest, my bare-metal homelab, up 24/7',
    'Writing field notes at blog.builtbynaki.tech',
  ],
  languages: ['Python', 'TypeScript', 'Go', 'Rust', 'SQL', 'Java'],
  shell: 'zsh',
  editor: 'neovim + VS Code',
  distro: 'Fedora Linux',
} as const;
