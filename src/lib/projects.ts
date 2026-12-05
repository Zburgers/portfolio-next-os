export interface Project {
  name: string;
  description: string;
  techStack: string[];
  githubUrl?: string;
  liveUrl?: string;
  category: string;
  image?: string;
  imageAlt?: string;
  imageSource?: string;
  featured?: boolean;
  /** Year the project started or last shipped meaningfully. */
  year?: string;
  status?: 'active' | 'shipped' | 'research' | 'experimental';
}

export const projects: Project[] = [
  {
    name: 'SandLabX',
    description:
      'A self-hosted network-lab control plane for QEMU/KVM, with versioned lab capsules, managed images, and browser-based console access.',
    techStack: ['Next.js', 'QEMU/KVM', 'React Flow', 'PostgreSQL'],
    githubUrl: 'https://github.com/Zburgers/SandlabsX',
    category: 'Systems · Network labs',
    featured: true,
    image: '/projects/sandlabx-topology.png',
    imageAlt: 'SandLabX canvas showing a router connected to a running Alpine node',
    imageSource: 'REPOSITORY SNAPSHOT',
  },
  {
    name: 'Agent OS',
    description:
      'A self-hosted reliability control plane for AI and automation, with durable task state, approval gates, and auditable external effects.',
    techStack: ['Node.js', 'PostgreSQL', 'Docker Compose'],
    githubUrl: 'https://github.com/Zburgers/agent-os',
    category: 'Systems · Agent operations',
    featured: true,
  },
  {
    name: 'Crip Wallet',
    description:
      'An open-source control plane for AI-operated wallets: owners define what an agent may do, how much it may spend, when a human must approve, and prove what actually executed.',
    techStack: ['TypeScript', 'PostgreSQL', 'Solidity', 'Anvil'],
    githubUrl: 'https://github.com/Zburgers/crip-wallet',
    category: 'Systems · Agent finance',
    featured: true,
    year: '2026',
    status: 'active',
  },
  {
    name: 'VibeVoice',
    description:
      'A cross-platform voice input app that transcribes locally with whisper.cpp and inserts text into the focused application.',
    techStack: ['Tauri', 'Rust', 'TypeScript', 'whisper.cpp'],
    githubUrl: 'https://github.com/Zburgers/vibevoice',
    category: 'Desktop · Local speech',
    featured: true,
    image: '/projects/vibevoice-control.png',
    imageAlt: 'VibeVoice control screen ready for local voice input',
    imageSource: 'REPOSITORY SNAPSHOT',
  },
  {
    name: 'FlashRL',
    description:
      'A deterministic reinforcement-learning benchmark with exact frame budgets, resumable runs and held-out evaluation — five seeds, 500 episodes, mean score 301.90 vs 126.18 random.',
    techStack: ['Python', 'PyTorch', 'DQN', 'Gymnasium'],
    githubUrl: 'https://github.com/Zburgers/FlashRL',
    category: 'Research · Reinforcement learning',
    image: '/projects/flashrl-preview.gif',
    imageAlt: 'FlashRL learned policy playing a Chrome Dino environment',
    imageSource: 'REPOSITORY SNAPSHOT',
  },
  {
    name: 'mdview',
    description:
      'A local-first Markdown desktop app with sanitized rendering, Mermaid diagrams, and native release builds for major desktop platforms.',
    techStack: ['Tauri', 'Rust', 'TypeScript'],
    githubUrl: 'https://github.com/Zburgers/mdview',
    category: 'Desktop · Local-first',
    image: '/projects/mdview-demo.png',
    imageAlt: 'mdview split editor and rendered Markdown preview',
    imageSource: 'REPOSITORY SNAPSHOT',
  },
  {
    name: 'CB Connect',
    description:
      'A consent-first couples health app with revocable sharing permissions and timezone-aware health tracking.',
    techStack: ['Next.js', 'TypeScript', 'Convex', 'Clerk'],
    githubUrl: 'https://github.com/Zburgers/cb-connect',
    liveUrl: 'https://cb.builtbynaki.tech',
    category: 'Product · Privacy',
    image: '/projects/cb-connect-live.png',
    imageAlt: 'CB Connect public landing page with a sample daily rhythm card',
    imageSource: 'PUBLIC SITE SNAPSHOT',
  },
  {
    name: 'Dayframe',
    description:
      'A privacy-focused daily journal for sleep, movement, and food, with local storage and ephemeral meal-image analysis.',
    techStack: ['Next.js', 'IndexedDB', 'Apple Shortcuts'],
    githubUrl: 'https://github.com/Zburgers/dayframe',
    category: 'Product · Personal data',
  },
  {
    name: 'OpenIQ',
    description:
      'An open, reproducible research program for psychometrically grounded cognitive assessment — IRT-scored, uncertainty reported, and never inflated into a fake “IQ”.',
    techStack: ['R', 'IRT', 'Psychometrics', 'Reproducible research'],
    githubUrl: 'https://github.com/Zburgers/OpenIQ',
    category: 'Research · Psychometrics',
    year: '2026',
    status: 'research',
  },
  {
    name: 'native-term-paste-ssh',
    description:
      'Paste a Windows clipboard image straight into an AI CLI running on a remote SSH server with one hotkey — the image lands in the server’s /tmp and the path is pasted for you.',
    techStack: ['PowerShell', 'OpenSSH', 'Windows'],
    githubUrl: 'https://github.com/Zburgers/native-term-paste-ssh',
    category: 'Tooling · Developer experience',
    year: '2026',
    status: 'shipped',
  },
  {
    name: 'Better Anvils',
    description:
      'A Fabric mod for Minecraft 26.2 that lowers XP cost for valid vanilla anvil work and lets high-cost results through, with a server-authoritative config screen.',
    techStack: ['Java', 'Fabric', 'Minecraft 26.2'],
    githubUrl: 'https://github.com/Zburgers/better-anvils',
    category: 'Games · Modding',
    year: '2026',
    status: 'shipped',
    image: '/projects/better-anvils.png',
    imageAlt: 'Minecraft anvil screen showing an enchantment cost of 100 levels for a diamond sword',
    imageSource: 'REPOSITORY SNAPSHOT',
  },
  {
    name: 'Homelab',
    description:
      'Razor Crest: a 24/7 bare-metal Linux platform hosting production sites, databases and automation, with self-hosted CI runners, custom-domain routing and RazorCtl, a private MCP endpoint for bounded lifecycle actions.',
    techStack: ['Linux', 'Docker', 'Coolify', 'GitHub Actions', 'Go', 'MCP'],
    category: 'Infrastructure · Self-hosted',
  },
  {
    name: 'Flappy Commit',
    description:
      'A small playable arcade game — “Midnight Arcade” — that lives in my GitHub profile repository and runs on GitHub Pages.',
    techStack: ['JavaScript', 'HTML', 'GitHub Pages'],
    githubUrl: 'https://github.com/Zburgers/Zburgers',
    liveUrl: 'https://zburgers.github.io/Zburgers/',
    category: 'Games · Browser',
    status: 'shipped',
  },
];
