<!--
  DRAFT for github.com/Zburgers/Zburgers (README.md). Not pushed. Everything inside this comment
  is a note for the owner and is invisible when GitHub renders the file; delete it or leave it.

  What changed from the current README
  - Banner: assets/identity.svg is replaced by the brand banner (the sky, the moon, the 27 stars,
    the hero line).
  - Links: LinkedIn -> /in/nakshatrakundlas/, blog -> blog.builtbynaki.tech, portfolio added,
    X added. "Nakshatra NeuraTech" and blog.nakshatraneuratech.dev are gone.
  - Intro and open-source section rewritten from src/lib/profile.ts (seven merged upstream PRs,
    all listed). Flappy Commit, the project cards, the snapshot, the snake and the footer are
    unchanged.
  - Check before pushing: the current README marks Pulse Analytics #49 as merged, but profile.ts
    counts 7 merged upstream PRs (OpenSRE and REA only). This draft follows profile.ts. If #49 did
    merge, add it to the table and to profile.ts (the count becomes 8).

  Where the banner image is served from (pick one)
  1. Raw GitHub URL on the portfolio repo (used below). Works once public/brand/github-banner.png
     is on main in Zburgers/portfolio-next-os (public repo). GitHub proxies and caches it through
     camo; after replacing the file, a changed query string (?v=2) forces a refresh.
  2. The deployed site: https://portfolio-next-os.vercel.app/brand/github-banner.png (or
     https://builtbynaki.tech/brand/github-banner.png once the domain points there). Same file,
     served by Vercel; depends on the deploy being up.
  3. Copy it into this repo as assets/banner.png and use ./assets/banner.png. Most robust: no
     cross-repo dependency, versioned with the README. Recommended once the art is final.
-->

<div align="center">

<a href="https://portfolio-next-os.vercel.app"><img src="https://raw.githubusercontent.com/Zburgers/portfolio-next-os/main/public/brand/github-banner.png" width="100%" alt="naki ✦ — Nakshatra Kundlas, full-stack, systems and AI engineer. I build the parts that keep working. builtbynaki.tech"></a>

[Portfolio](https://portfolio-next-os.vercel.app) · [Blog](https://blog.builtbynaki.tech) · [LinkedIn](https://www.linkedin.com/in/nakshatrakundlas/) · [X](https://x.com/_nx8i_) · [Email](mailto:ekagra7865@gmail.com) · [Open source](https://github.com/pulls?q=is%3Apr+author%3AZburgers+is%3Apublic)

</div>

I'm **Nakshatra** (naki), a full-stack, systems and AI engineer in Delhi NCR. I ship backend systems, local-first software and applied AI tools, then test what happens when production gets weird.

Right now that means backend and reliability work at Analytics Depot, moving legacy PHP apps to React and Express for Seven Oceans, building **Crip Wallet** (bounded financial authority for AI agents), and keeping **Razor Crest**, my bare-metal homelab, up 24/7. Away from the serious bits: Minecraft mods, tiny games, and an unreasonable number of side projects.

## A small detour

[![Flappy Commit — fly through a moonlit city. Click to play.](./assets/flappy-commit.svg)](https://zburgers.github.io/Zburgers/)

<div align="center"><sub>Space / ↑ / tap to fly · classic or chill · your best score stays with you</sub></div>

## Things I've built

<img src="./assets/homelab.svg" width="100%" alt="Homelab — self-hosted Linux applications, continuous delivery and owner-approved AI operations">

<a href="https://github.com/Zburgers/SandlabsX"><img src="./assets/project-sandlabsx.svg" width="49%" alt="SandLabX — repeatable QEMU/KVM network labs with browser consoles"></a>
<a href="https://github.com/Zburgers/vibevoice"><img src="./assets/project-vibevoice.svg" width="49%" alt="VibeVoice — private desktop dictation with Rust, Tauri and whisper.cpp"></a>
<a href="https://github.com/Zburgers/FlashRL"><img src="./assets/project-flashrl.svg" width="49%" alt="FlashRL — deterministic reinforcement learning, five training seeds and 500 held-out episodes"></a>
<a href="https://github.com/Zburgers/mdview"><img src="./assets/project-mdview.svg" width="49%" alt="mdview — local Markdown reader, Mermaid diagrams and native updates"></a>

**Also building:** [CB Connect](https://github.com/Zburgers/cb-connect), a real-time couples health app with revocable partner permissions; and [Crip Wallet](https://github.com/Zburgers/crip-wallet), budgets, approvals and reconciliation for agent spending, verified on a local chain with mock assets.

<div align="center">

[Explore all repositories ↗](https://github.com/Zburgers?tab=repositories)

</div>

## Beyond my own repos

Seven merged pull requests upstream, in **OpenSRE** and **REA**:

| Project | Contribution | PR |
| --- | --- | --- |
| OpenSRE | Make Snowflake query history citeable evidence | [#5646](https://github.com/Tracer-Cloud/opensre/pull/5646) |
| OpenSRE | Report bytes transferred alongside file counts in SyncReport | [#4569](https://github.com/Tracer-Cloud/opensre/pull/4569) |
| OpenSRE | Rename the session-goal continuation prompt helper | [#5644](https://github.com/Tracer-Cloud/opensre/pull/5644) |
| OpenSRE | Use `HTTPStatus` in the Vercel, AWS Lambda and Codex OAuth clients | [#4501](https://github.com/Tracer-Cloud/opensre/pull/4501) · [#4500](https://github.com/Tracer-Cloud/opensre/pull/4500) · [#4493](https://github.com/Tracer-Cloud/opensre/pull/4493) |
| REA | Preflight XML plist nesting before keyed archive decoding | [#2161](https://github.com/morluto/rea/pull/2161) |

I also have pull requests and issue work in Pulse Analytics, T3 Code, OpenCode, and the Cursor and Codex model catalog. [All contributions ↗](https://github.com/pulls?q=is%3Apr+author%3AZburgers+is%3Apublic)

I also maintain [Minecraft mod ports](https://github.com/Zburgers/more-big-trees), because sometimes the important engineering problem is bigger trees.

## Notes from the workbench

**[blog.builtbynaki.tech ↗](https://blog.builtbynaki.tech)**

Experiments, build notes, and what I learn when software meets real use.

## In the commit history

<img src="./assets/github-snapshot.svg" width="100%" alt="GitHub contributions, public repositories, merged public pull requests and language share">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Zburgers/Zburgers/output/github-contribution-grid-snake-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/Zburgers/Zburgers/output/github-contribution-grid-snake.svg">
  <img src="https://raw.githubusercontent.com/Zburgers/Zburgers/output/github-contribution-grid-snake.svg" width="100%" alt="The contribution snake, eating its way through my commit history">
</picture>

<img src="./assets/footer.svg" width="100%" alt="Made with love and Red Bull. Usually after midnight.">
