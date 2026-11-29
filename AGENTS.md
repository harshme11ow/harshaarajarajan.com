# AGENTS.md — Harshaa's Originals

> Repository-level guidance for Codex working on `harshaarajarajan.com`.
> Last prepared: 2026-11-28 from project discussions and previously generated source snapshots.
> **The checked-out repository is authoritative.** This file describes the intended architecture and established design decisions; inspect current files before assuming a particular patch is installed.

## 1. Project mission

Build and maintain **Harshaa's Originals**, a personal portfolio and creative website for an electrical engineering student. The website should showcase engineering depth **and** personality:

- Engineering projects and detailed technical case studies.
- CV, education, experience, and professional qualifications.
- Personal story, interests, and journal entries.
- Vlogs, films, and other creative work under **Originals**.
- Social links and contact information.

Audience includes engineering recruiters, collaborators, and curious visitors. Prioritize credible technical explanations, excellent interaction design, responsiveness, and fast loading over gratuitous effects.

## 2. Repository and stack

- The GitHub repository is `harshaarajarajan.com` (repository root).
- **The real Astro application is in `website/`, not the repository root.** Some older standalone `index.html`, `styles.css`, `script.js`, and stray Astro config files may still exist in the root; do not confuse them with the production app.
- Core stack: **Astro + React + JavaScript/JSX + CSS**, with Astro static output. Use React islands for stateful interactivity; ordinary content pages can remain Astro.
- Astro's `ClientRouter` is used for in-site transitions, and the navigation island is preserved across routes with `transition:persist`.
- The site's interactive animation tooling can include native CSS, React, and Motion if actually installed. **Inspect `website/package.json` before adding any dependency.** Do not introduce Three.js, GSAP, Tailwind, or another heavy framework merely to make a small effect.
- Local development is typically on Windows in VS Code. PowerShell's script policy may block `npm.ps1`; `npm.cmd` works without changing that policy.
- Development occurs across a desktop and laptop via Git/GitHub. Do not assume unpublished changes exist on the other machine.

### Expected project map (verify before editing)

```text
harshaarajarajan.com/
├── AGENTS.md                      <- this file; keep at repository root
├── website/
│   ├── package.json
│   ├── package-lock.json
│   ├── astro.config.mjs
│   ├── tsconfig.json
│   ├── wrangler.jsonc             <- may be present; inspect if editing deployment
│   ├── public/                    <- publicly served assets, PDFs, thumbnails
│   └── src/
│       ├── components/
│       │   ├── SiteNav.jsx        <- Halo-style persistent route navigation
│       │   ├── SatelliteScene.jsx <- interactive ASCII spacecraft on homepage
│       │   ├── ProjectArchiveReel.jsx <- 3-scene animated ASCII reel
│       │   ├── ProjectCard.astro
│       │   └── HomeBoot.jsx       <- home-only CRT entrance, if retained
│       ├── data/
│       │   ├── site.js            <- branding, social links, navLinks
│       │   ├── projects.js        <- project cards and case-study text
│       │   ├── journal.js         <- journal entries
│       │   └── originals.js       <- creative-work entries
│       ├── layouts/
│       │   └── BaseLayout.astro   <- shared head, nav, footer, transitions
│       ├── styles/
│       │   └── global.css         <- site-wide aesthetic and responsive rules
│       └── pages/
│           ├── index.astro
│           ├── about.astro
│           ├── cv.astro
│           ├── connect.astro
│           ├── originals.astro
│           ├── 404.astro
│           ├── projects/index.astro
│           ├── projects/[slug].astro
│           ├── journal/index.astro
│           └── journal/[slug].astro
```

If an expected file is missing, find the actual implementation/import before creating a replacement. Earlier setup problems were caused by missing `src/data/site.js`, duplicate parent `tsconfig.json`, and running npm in the repository root rather than `website/`.

## 3. Routes and information architecture

| Route | Intent |
| --- | --- |
| `/` | Animated homepage, intro, interactive ASCII satellite, featured work. |
| `/projects` | Engineering project archive and ASCII animation reel. |
| `/projects/[slug]` | Individual technical case study for each project. |
| `/about` | Biography, interests, and extracurriculars. |
| `/cv` | Education, skills, experience, résumé download when supplied. |
| `/journal` | Blog / engineering notes / personal writing. |
| `/journal/[slug]` | Individual journal entry. |
| `/originals` | Vlogging, films, creative experiments, and nontechnical work. |
| `/connect` | Socials and contact details. |

The original six-tab navigation was expanded with **Originals**; it may now have seven top-level links. Navigation entries should be defined centrally, usually in `src/data/site.js`, not duplicated independently across pages.

## 4. Visual direction — preserve this identity

**Minimalist retro × futuristic engineering workstation**, not neon cyberpunk, not a generic corporate portfolio, not an overdecorated OS simulator.

- Core colors: deep near-black navy / **Prussian blue** (`#003153`) with restrained icy blue, steel blue, and pale off-white accents. Representative background used previously: `#071925` or neighboring dark navy tones. **Actual CSS variables in the checked-out repo take precedence.**
- Monospace accents, technical labels, subtle grid/CRT details, careful spacing, crisp borders, and nostalgic workstation/terminal motifs.
- Large, readable editorial headlines and clean hierarchy; never sacrifice legibility to ASCII or decorative effects.
- No return to the discarded bright-orange/pink, heavy sci-fi dashboard, or tacky glitch aesthetic unless asked.
- Use **H/R**, not **H/O**, for monograms throughout. Preserve the recognizable brand name **Harshaa's Originals**.
- Subtle, physically plausible animation and thoughtful hover states; avoid incessant flashes and unnecessary startup delays.
- Respect `prefers-reduced-motion` for all animations. Controls should be keyboard accessible and have clear labels.

## 5. Essential interaction behavior (avoid regressions)

### Navigation

- The global nav is a **Halo Tabs–Pill inspired** sliding indicator, implemented with semantic **links between URLs**. Do not replace real route links with content-only tabs just to match a UI library example.
- **The pill must not reset to Home and animate from the beginning after each page change.** Preserve React island state across Astro navigation or use another solution with the same UX. Initial hard loads should position the active pill without a visible slide-in from the first tab.
- Maintain back/forward support and the current-page `aria-current` semantics.
- The active pill's small blue line/highlight must stay **inside the rounded pill caps**, especially at Home and Connect (or whichever tab is first/last). In prior CSS this was addressed around `.halo-track`, `.halo-indicator`, and `.halo-indicator::before` with clipped overflow and inset highlight.
- Mobile navigation must not clip at the left/right viewport edges. On narrow phones the seven tabs should wrap/reflow into a deliberate layout; never assume one horizontal row fits. Check 320px, 375–390px, tablet, and desktop widths.

### Homepage

- Preserve the subtle **CRT power-on / horizontal light beam** effect on entry to **the homepage only**; do not play it on every route or flash it repeatedly during navigation.
- The homepage hero should feature an **interactive ASCII-style satellite**, not just a static drawing. Existing implementation projects 3D geometry to text and supports dragging, rotating, and selecting subsystems.
- Earlier requested initial satellite view was an elevated three-quarter angle (approximate `yaw: -0.78`, `pitch: 0.42`); verify against source before changing. Keep visible depth in the initial pose.
- Keep interactions performant on mobile and respect reduced-motion preferences.

### Project Archive animated ASCII reel

- Located to the right of **Project Archive** on desktop, reflowing below the intro on mobile. Existing implementation is `src/components/ProjectArchiveReel.jsx` with a fixed-size text canvas (historically 60 columns × 22 rows).
- Keep **three engineering scenes** only, in a repeating loop:
  1. **CubeSat communications:** Stationary CubeSat in space; animated radio packet downlink/uplink to a ground station. **No rocket launch** and no drifting satellite body.
  2. **Vehicle test and telemetry:** Compact, fairly short car stays **in its lane**; passing road marks, moving speed streaks, and animated wheels convey speed. Transition to a **simulated** telemetry display (CAN / RPM / throttle / speed); driving and telemetry should have approximately equal viewing time.
  3. **ESP32 wireless lamp:** ESP32 sends an RF/Wi-Fi-style message to a **separate receiving node** that turns on a bulb. **Do not depict the transmitter as directly wired to the bulb.** Bulb silhouette should be recognizable and its rays expand symmetrically on all sides.
- No public-speaking/MUN scene (not an engineering project), no drifting car, and no rocket.
- **Scene transitions must be seamless:** Character-by-character dissolve should blend into an **already-animating incoming scene** instead of showing a frozen initial frame followed by a reset/pause. Retain Play/Pause, Next controls and reduced-motion support.
- Previously generated telemetry numbers are illustrative; label them as simulated, not measured readings from a real car.

## 6. Content and truthfulness

- The site currently includes or has included case-study scaffolds for:
  - UGA Small Satellite Research Lab hardware (BoBa / MEME-Sat work).
  - UGA Motorsports Formula EV electronics (brake/accelerator sensing, electronic throttle control).
  - Personal Accord telemetry experiments (ESP32, vehicle diagnostics / CAN / OBD-II).
  - Transcribbl (handwriting/forms-to-structured-data software idea).
- These are **content starting points**, not proof that all systems are complete. Do not invent measurements, test results, job titles, affiliations, URLs, photos, or publication approvals.
- The `/originals` archive is for actual vlogs/creative work. Keep unprovided videos, external URLs, socials, thumbnails, and résumé links as explicit placeholders until real assets are supplied.
- Engineering project content should distinguish **problem / role / constraints / approach / testing / outcome / lessons learned**. Avoid revealing lab or university project information that has not been cleared for publication.
- For updates to project titles, cards, or journal entries, edit shared data sources instead of duplicating content in each page. Do not change slugs without accounting for old links.

## 7. How Codex should work in this repository

1. **Read `AGENTS.md`, then inspect only the files relevant to the request.** Start with the page/component/data source and its immediate dependencies; use search when necessary. Do not dump the entire repository or read generated `dist/`, `node_modules/`, large binaries, or old ZIPs unless needed.
2. **Implement edits directly in existing files.** Do not ask the user to manually copy/paste full rewrites or generate replacement ZIPs when Codex can modify the workspace itself.
3. **Prefer minimal diffs.** Preserve current design, behavior, content, routing, and existing dependencies unless the task explicitly calls for changes. Avoid needless framework swaps, large refactors, and unrelated formatting.
4. For a multi-file feature, first give a short plan with targeted files and intended result, then implement and verify. For a tiny fix, edit directly.
5. Before editing shared components or global CSS, consider every consuming page, mobile breakpoints, and browser navigation behavior. Avoid appending repeated overrides if the underlying rule can safely be corrected in place.
6. Check the actual `package.json` before installing packages. Ask before adding sizable dependencies or making breaking architecture changes.
7. Run the most relevant available checks. At minimum after meaningful changes, run `npm.cmd run build` **from `website/`** and report the result accurately. For UI updates, inspect locally in browser or report that visual verification was unavailable; never claim to have tested what was not tested.
8. For every completion report: give a brief description, **files changed**, how to preview/test, whether the build passed, and any remaining concerns. Be concise; don't paste hundreds of lines of generated source unless requested.
9. **Do not push to GitHub or deploy to Cloudflare without explicit user authorization.** Do not delete user content, overwrite custom edits, or expose secrets.
10. If a specification here conflicts with the checked-out app or the user's newest request, prefer the user's newest request and the actual repository state; flag material uncertainties rather than guessing.

## 8. Commands and deployment

Use the current repository path; **the npm commands below belong inside `website/`**:

```powershell
cd website
npm.cmd install       # first clone or after dependency changes
npm.cmd run dev       # local Astro server (often http://localhost:4321)
npm.cmd run build     # required production verification
```

- Production is hosted on **Cloudflare Workers Static Assets**, not a self-hosted Raspberry Pi.
- Existing public domain: `harshaarajarajan.com`.
- Existing Worker name observed in Cloudflare dashboard: `harshaarajarajan-com`.
- GitHub integration builds from `main` with **root directory `website`** and `npm run build`; inspect actual Cloudflare/Wrangler settings before changing deploy commands.
- `website/wrangler.jsonc`, if present, must target the **existing** Worker and output directory `./dist` for static builds. Do not silently create a second Worker or change domain routing.
- User normally deploys by reviewing local edits, committing/pushing to GitHub, then letting Cloudflare build automatically. Verify the production build and routes before recommending release.
- Never commit `node_modules/`, `dist/`, local credentials, or build secrets. Keep `.gitignore` current.

## 9. Current priorities / optional future additions

- Keep improving the website's responsive polish and real content.
- Build detailed case studies supported by actual engineering screenshots/photos and cleared technical evidence.
- Add carefully optimized scrolling/parallax/page transitions and selective background video as the content warrants; avoid making video a requirement for the initial static portfolio.
- Make the site itself an exemplary engineering project: measurable performance, accessibility, readable source, maintainability, and clean deployment.

**Operating principle:** The site should feel like a carefully engineered retro-futuristic personal archive—not a collection of flashy UI demos. Make the smallest high-quality change that accomplishes the user's request.
