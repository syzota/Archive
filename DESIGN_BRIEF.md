# SYZOTA — The Archive

Design brief · 30 December 2026 · version 0.1

## Direction

A personal developer portfolio imagined as an original collectible CD archive: music is the navigation metaphor, superhero/comic culture is the visual language, and software engineering, research and community work are the content. It should feel like an interactive record shop and a collector's edition, not a conventional résumé template or a replica of any inspiration site.

Working headline: **CODE. ROCK. REPEAT.**

- Intro: fullscreen spinning disc / wireframe loader, genuine loading progress, skip, followed by a cinematic reveal of the first CD.
- Hero: an original interactive jewel case and iridescent disc; open, close, rotate and switch records.
- Archive: alternate shelf / gallery layouts, with keyboard and touch access.
- Superhero nods: ink outlines, halftone, comic panels, bold typography, action lines, energy and team/hero motifs. Original cover artwork only; no Marvel logos, copied characters or copied comic panels.
- Music: pop-rock editorial energy, collectible records, sleeve artwork and tracklist navigation. Actual songs are not included; selected authorized music links can be added later at the user's discretion.
- Japan/anime: a small personal-interest note, not a dominant design theme.
- Recruiter-friendly: a direct accessible link to projects, research, CV and contact when final content is ready.

## Palette

| Role | Color |
|---|---|
| Hero red | #ED1D24 |
| Hero blue | #1D4E9E |
| Comic yellow | #FFD32A |
| Ink black | #111111 |
| Comic white | #F5F3EB |
| Cartoon white | #F8F7F2 |

Typography in the prototype: Barlow Condensed and Inter, with monospace accents. Production typography and font licensing should be reviewed prior to deployment.

## Information architecture

| Album | Contents |
|---|---|
| Origin Story | Profile, values, education, professional experience, organizational roles, leadership; CV slot |
| The Projects | Institutional and community websites, mobile, full-stack, data analysis, GIS, AI and academic/personal projects; filter by type and status |
| Research Files | Five reported papers, publication links, individual contributions, research topics, seminar speaking |
| The Arsenal | Frontend, backend, mobile, database, AI/data, GIS, testing, development tools; distinguish established skills from skills currently being learned |
| Hall of Fame | BNSP Junior Web Developer, bootcamp and Huawei learning credentials, competition awards; proof slots |
| Off the Record | Pop rock, music, the original Avengers plus Peter Parker, Japan aesthetic/anime; optional selected links |

Each project detail should eventually include: purpose/problem, role, scope and individual contribution, timeline/status, stack, screenshots or media, repository/demo link (if safe and public), and outcomes where supported. Ongoing, academic, certification/dummy and production projects must be labeled correctly. Team leadership must not be claimed for a specific project unless confirmed. Research details and publication metadata should be verified against the supplied links in the content phase.

## Reference map (keep these links)

These are sources of design ideas, not instructions to reproduce their styles, assets or proprietary interfaces. Inspect each demo's actual implementation and license before adapting any source code. This first prototype does not copy any reference's code or artwork. The supplied FreeFrontend anchor titles and planned roles are the working map; not every anchored demo was independently verified.

### Primary visual references

1. **[DISC Archive](https://discarchive.art/)** — highest priority: the CD archive metaphor, physical media interaction, collection exploration, opening experience.
2. **[DISC Archive — Awwwards](https://www.awwwards.com/sites/disctm-3d-cd-archive)** — wireframe preloader, Wave/Shelf collection concepts, 360-degree jewel case inspection.
3. [Arc Marumo](https://www.arcmarumo.com/) — cinematic art direction and interaction reference.
4. [Shopify BFCM](https://bfcm.shopify.com/) — bold immersive experience reference.
5. [MIMOM](https://mimom.net/) — playful, personable micro-interactions reference.

### Effects and motion references

| Reference | Possible use in the original portfolio |
|---|---|
| [Spectral 3D ghost effect](https://freefrontend.com/webgl/#2026-02-23-interactive-spectral-3d-ghost-effect-l) | GLSL distortion, cursor-responsive spectral energy |
| [Bouncy bear theme toggle](https://freefrontend.com/page/7/#2026-05-28-bouncy-bear-theme-toggle-switch-l) | Playful day/night toggle, with an original record-shaped control |
| [Cosmic 3D galaxy button](https://freefrontend.com/page/12/#2026-02-28-cosmic-3d-galaxy-button-l) | Special CTA hover treatment |
| [Sticky scroll text reveal](https://freefrontend.com/page/13/#2026-02-22-scroll-driven-sticky-text-reveal-l) | Origin story or personal mission |
| [Flipping playing cards](https://freefrontend.com/page/18/#2026-01-02-flipping-playing-cards-l) | Technical skill cards and credentials |
| [fitzsyke CodePen](https://codepen.io/fitzsyke/pen/pKdYyE) | Animated illustration and stylized transitions |
| [Continuous GSAP sections](https://freefrontend.com/javascript-scroll-effects/page/2/#2025-09-04-animated-continuous-sections-with-gsap-l) | Scroll-driven chapter transitions |
| [quicksilversel CodePen](https://codepen.io/quicksilversel/pen/OJrpyEd) | Scroll/card stacking interaction |
| [filipz CodePen](https://codepen.io/filipz/pen/gbONezG) | Three.js/GSAP interaction experiments |
| [jh3y CodePen](https://codepen.io/jh3y/pen/ZYzKyXx) | Scroll-linked text/typography |
| [filipz CodePen](https://codepen.io/filipz/pen/ogXXXPJ) | ScrollTrigger and smooth layout motion |
| [jh3y CodePen](https://codepen.io/jh3y/pen/ExPVzBY) | Booklet/sleeve or paginated project case-study motion |
| [FreeFrontend](https://freefrontend.com/) | Continuing inspiration collection; select effects according to purpose |

## Build plan

1. Prototype now: self-contained HTML/CSS/JS, native WebGL2 + GLSL ES 3.00 for analytic CD rendering; CSS fallback, CSS 3D case, intro, six albums, tracklist, theme control.
2. Learn and migrate: Next.js + TypeScript, Three.js / React Three Fiber / Drei for real 3D geometry and scene management; custom GLSL shader materials for CD reflections and comic effects. GSAP/ScrollTrigger and Lenis only when they improve scroll storytelling. Maintain one primary rendering canvas, accessible HTML navigation and motion-reduced mode.
3. Build public content sections and static, filterable project/research collections. Keep source data organized in editable structured files, not hard-coded throughout the interface.
4. Add media only after user review. Blank/dummy placeholders for project screenshots, CV, certificates, activity documentation and photos. Do not use or publish private data; no profile or contact details in this initial prototype.
5. Test desktop, mobile, keyboard navigation, reduced motion, WebGL fallback, rendering performance and link accuracy. Review content and accessibility before any public deployment.

## Prototype status

Local proof-of-concept only. The hero is a CSS jewel case plus a shader-rendered disc, not a complete Three.js 3D model. The cloud browser had no WebGL2 context; the CSS fallback, album navigation, case toggle, tracklist and theme toggle were verified there. The native shader still needs GPU-enabled browser testing. No audio is included. No final CV, private photo, contact info, certificates, screenshots or activity documentation are embedded. Some project themes/names and reported accomplishments are used as illustrative content; no claim of independent verification is implied.

## Implementation update — v0.2
The original concept is now a local Next.js project. Three.js/React Three Fiber/Drei, custom GLSL, GSAP ScrollTrigger, Lenis, and Anime.js are implemented. The project includes six collection albums with Shelf/Wave modes, scroll-driven pinned hero and horizontal featured projects, a filterable catalog of 18 draft projects, research, skills, credentials and personal interests. Content and private documentation remain pending final review; no deployment was performed. See README for run instructions and verification limitations.
