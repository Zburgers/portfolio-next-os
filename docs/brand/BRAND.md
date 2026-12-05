# built by naki ✦ · Line Printer Almanac

The identity of Nakshatra Kundlas ("naki"), full-stack, systems and AI engineer in Delhi NCR.
Domain **builtbynaki.tech** · blog **blog.builtbynaki.tech** · X **@\_nx8i\_** · GitHub **Zburgers**.

The site takes its tokens from `src/styles/brand.css`. The static sRGB equivalents used by the
social cards, banner generator and icon artwork are recorded in `src/components/brand/geometry.ts`.

## 1. Story

**I build the parts that keep working.** The site is a continuous-form printout with green-bar
paper, blue-black text and a vermilion ribbon for emphasis. Its default stock is light. The
optional night run sets the same printout on dark carbon stock.

Nakshatra is Sanskrit for lunar mansion, one of the 27 star groups along the moon's path. The
interactive hero keeps its ASCII moon and star arc. The four-point star signs the printout.

## 2. The mark ✦

The naki star has four concave sides and a 13° lean. It is centred on (12, 12) in a 24-unit box.
Use the display cut from 20 px and the fuller small cut at smaller sizes. Give the mark at
least half its height in clearspace when it stands alone. Minimum sizes are 14 px for the star,
16 px for a square icon tile and 12 px text for the wordmark or lockup.

| Version | Use |
| --- | --- |
| Vermilion on paper | Primary mark for navigation, social cards and banners |
| Blue-black on paper | Single-ink print or a page with nearby vermilion emphasis |
| Paper on ink | Reversed artwork for an ink tile or a night-run layout |
| Square app tile | Vermilion star and a single green bar on paper. The SVG also supports night run |

Use the supplied SVG path for artwork and the text glyph ✦ in running copy. Keep the path's
proportions and angle. Avoid outlines, glow, gradients, film grain, badges and rounded tiles.
The avatar's 27-dot ring is reserved for the avatar.

## 3. Lockups

| Component | Reads | Use |
| --- | --- | --- |
| `<Wordmark />` | ✦ naki | Navigation. IBM Plex Mono, −0.01em tracking, 1.05em mark, 0.45em gap |
| `<Lockup />` | built by naki ✦ | Footer. Tertiary ink for “built by”, ink for “naki”, vermilion for the star |
| `<Mark />` | ✦ | Standalone mark. Uses the surrounding `currentColor` |

The components live in `src/components/brand/Mark.tsx`. Keep the wordmark's SVG and text span
as siblings so the résumé can hide the text at narrow widths. Use **naki** for the handle and
**Nakshatra Kundlas** for the full name.

## 4. Colour

The values below are the rounded 8-bit sRGB equivalents of the OKLCH source tokens.

| Token | Paper | Night run | Role |
| --- | --- | --- | --- |
| `--nx-bg` | `#f4f8f5` | `#09100d` | Paper ground |
| `--nx-bg-raise` | `#fbfdfb` | `#0f1713` | Raised sheet |
| `--nx-bg-sunk` | `#e8efea` | `#050907` | Platen shadow |
| `--nx-surface` | `#edf3ef` | `#121a17` | Surface fill |
| `--nx-bar` | `#dcf2e4` | `#0d1a13` | Green-bar band |
| `--nx-bar-2` | `#c8e9d4` | `#11241a` | Strong band |
| `--nx-hole` | `#d5ddd7` | `#030504` | Tractor-feed holes |
| `--nx-fg` | `#121824` | `#e3eae4` | Primary ink |
| `--nx-fg-2` | `#39404c` | `#b5bdb6` | Secondary ink |
| `--nx-fg-3` | `#5b616a` | `#8a918b` | Tertiary ink |
| `--nx-accent` | `#c21a13` | `#f76046` | Vermilion ribbon |
| `--nx-accent-2` | `#a2080c` | `#ff8c68` | Interactive accent |
| `--nx-green` | `#10703a` | `#6fc884` | Status and positive diffs |

Use ink for reading and reserve vermilion for the mark, a single point of emphasis in a headline,
focus, selection and live state. Keep green status ink for functional indicators. The green bars
are the paper stock. Use `--nx-line-3` for the dashed perforation and `--nx-on-accent` or
`--nx-on-ink` for text over solid ribbon fills.

## 5. Type

| Role | Face | Setting |
| --- | --- | --- |
| Display | Archivo | Width axis 118, weight 720, tracking −0.035em and line-height 0.96. Use `--nx-step-4` for the hero and `--nx-step-3` for section heads |
| Emphasis | Archivo | Keep the display settings and use vermilion |
| Lede and body | Archivo | Normal width, secondary ink. Lede at `--nx-step-1` and 1.45 line-height. Body at `--nx-step-0` and 1.55 line-height |
| Labels | IBM Plex Mono Medium | Uppercase with 0.06em tracking and tertiary ink |
| Data and code | IBM Plex Mono | Regular or Medium |

Static cards use Archivo Expanded Bold (width 125, weight 700) and IBM Plex Mono Regular and
Medium. The static TTFs and SIL Open Font License 1.1 texts are in `src/app/fonts/`.

- [Archivo Expanded Bold from Omnibus-Type](https://github.com/Omnibus-Type/Archivo/tree/master/fonts/ttf)
- [IBM Plex Mono from the Google Fonts distribution](https://github.com/google/fonts/tree/main/ofl/ibmplexmono)

## 6. Print motifs

- **Green bars** group the page into readable rows. Use a 1.5 rem line pitch and shade every
  other group of three lines. Keep text contrast consistent over paper and bands.
- **Perforations** mark where one sheet or section tears from the next. Use a thin dashed rule
  at section breaks and in social-card headers and footers.
- **Sprocket holes** stay in the paper margins. Use a 14 px column, 9 px circles and one hole per
  line pitch on the web. Keep the rails outside the reading area.
- **Square corners** apply throughout the printout, including rows, controls and icon tiles.

## 7. Motion and static artwork

Use quick, mechanical movement. Token durations are 620 ms for entrances and 180 ms for fast
state changes. The vermilion live cursor is a solid upright block that blinks in 1.1 s steps.
Reduced-motion styles keep it still. Keep the ASCII moon and the 27-point arc in the interactive
hero. Use the printed page and static star for share artwork.

Keep banner copy clear of social profile photos and retain breathing room around the mark.
Both card layouts share paper, holes and rules. The portfolio carries the positioning line and
the résumé carries verifiable results with their context.

## 8. Voice

Plain, specific, confident, first person. No hype.

1. **Say "I".** It's one person's work.
2. **Numbers keep their qualifiers.** "In isolated benchmarks" stays attached to the benchmark.
3. **Name the thing.** OpenSRE, whisper.cpp, Razor Crest. Not "a leading platform".
4. **Short sentences.** No exclamation marks. Sentence case.
5. **Give each headline one point of emphasis.** Set it upright in vermilion. Use commas or periods in place of em dashes.

| Don't | Do |
| --- | --- |
| Passionate full-stack engineer leveraging cutting-edge AI. | I ship backend systems, local-first software and applied AI tools. |
| Blazing-fast, highly optimised APIs. | Median persistent-call latency went from 3,459 ms to 2.8 ms in isolated benchmarks. |
| Revolutionary privacy-first AI dictation. | Dictation that runs on your machine. Recorded audio never goes to a transcription service. |
| Active open-source contributor to top projects. | Seven merged pull requests upstream, in OpenSRE and REA. |
| Results-driven problem solver. | I cut sandbox-worker memory 56% by replacing large IPC payloads with bounded manifests. |

**Words we don't use:** passionate, ninja, rockstar, guru, cutting-edge, leverage, synergy,
seamless, revolutionary, game-changing, blazing, 10x, "AI-powered" without saying what the AI does.

---

## 9. Bios and profile copy

Every claim below comes from `src/lib/profile.ts`. Character counts include spaces.

### X bio (≤ 160)

- **A** (149): `Full-stack, systems & AI engineer in Delhi NCR. I build the parts that keep working: backends, local-first tools, reproducible AI. builtbynaki.tech ✦`
- **B** (148): `I build the parts that keep working. Backend and reliability, local-first software, a bare-metal homelab that stays up 24/7. blog.builtbynaki.tech ✦`

Name field: `naki ✦` · Website: `builtbynaki.tech` · Location: `Delhi NCR, India`

### LinkedIn headline (≤ 220)

- **A** (155): `Full-Stack, Systems & AI Engineer · Backend and reliability, local-first software, reproducible AI · I build the parts that keep working · builtbynaki.tech`
- **B** (171): `Backend & Systems Engineer at Analytics Depot (freelance) · Cut sandbox-worker memory 56% · 7 merged upstream PRs in OpenSRE and REA · Full-stack, systems & AI · Delhi NCR`

### LinkedIn About (~150 words)

> I build the parts that keep working: backends, the jobs behind them, and the machines they run on.
>
> At Analytics Depot I do backend and reliability work. I cut sandbox-worker memory by 56% by replacing large IPC payloads with bounded manifests, and took median persistent-call latency from 3,459 ms to 2.8 ms in isolated benchmarks. At Seven Oceans Holdings I am moving legacy PHP internal apps to React and Express without breaking the workflows people rely on.
>
> Outside client work I build local-first tools: VibeVoice, on-device dictation with whisper.cpp, and mdview, a Markdown reader in Rust and Tauri. I run Razor Crest, a bare-metal homelab, and I keep AI results reproducible. FlashRL scores 301.9 against 126.2 for a random policy, with per-run data published. I have seven merged pull requests upstream, in OpenSRE and REA.
>
> B.Tech in AI and Data Science, Shiv Nadar University Chennai. Based in Delhi NCR.

### GitHub bio (≤ 160)

(155) `Full-stack, systems & AI engineer in Delhi NCR. Backends, local-first tools and AI you can reproduce. I build the parts that keep working. builtbynaki.tech`

### X pinned post

Attach the homepage OG card (`/opengraph-image`) or, better, a 6–8 s screen recording of the
hero moon changing phase as the cursor moves.

> I'm naki. Nakshatra means lunar mansion, hence the moon.
>
> I build backends and the parts that keep them working: 56% less sandbox-worker memory, 3,459 → 2.8 ms median call latency, 7 merged upstream PRs.
>
> Everything else: builtbynaki.tech ✦

(240 characters.) Reply to it with the blog when a new post goes up, so the pin collects the work.

---

## 10. Asset inventory

| Asset | Path | Notes |
| --- | --- | --- |
| React mark and lockups | `src/components/brand/Mark.tsx` | Mark, Wordmark and Lockup |
| Mark geometry and colours | `src/components/brand/geometry.ts` | Star paths and static sRGB values |
| Sky geometry | `src/components/brand/sky.ts` | Deterministic ASCII moon and 27-point path |
| Card helpers | `src/components/brand/og.tsx` | Font loading, paper stock and perforation |
| Favicon | `src/app/icon.svg` and `src/app/favicon.ico` | Paper tile, small star, 16 / 32 / 48 px ICO |
| Apple touch icon | `src/app/apple-icon.tsx` | 180 × 180 paper tile |
| Portfolio cards | `src/app/opengraph-image.tsx` and `src/app/twitter-image.tsx` | 1200 × 630 |
| Résumé cards | `src/app/resume/opengraph-image.tsx` and `src/app/resume/twitter-image.tsx` | 1200 × 630 |
| Card fonts | `src/app/fonts` | Three static TTFs and two OFL 1.1 files for this identity |
| Mark artwork | `public/brand/mark.svg`, `mark-ink.svg`, `mark-bone.svg`, `mark-1024.png` | Vermilion, ink and paper SVGs. The paper variant retains its existing URL. The PNG is 1024 × 1024 on transparent |
| Avatar | `public/brand/avatar-ring.svg` and `avatar-ring-1024.png` | Vermilion star and 27 points on green-bar paper |
| X banner | `public/brand/x-banner.png` | 1500 × 500. Copy starts at x 436 |
| LinkedIn banner | `public/brand/linkedin-banner.png` | 1584 × 396. Copy starts at x 496 |
| GitHub banner | `public/brand/github-banner.png` | 2560 × 840, rendered at 2× |
| Asset generator | `docs/brand/build/banners.mjs` | `node docs/brand/build/banners.mjs [x\|linkedin\|github\|all] [outDir]`. Node 22+ and Playwright Chromium. The `all` mode also writes the mark and avatar files |
| GitHub profile README draft | `docs/brand/github-profile-README.md` | Draft for `Zburgers/Zburgers` |
