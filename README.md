# K J Raksheeth — Portfolio

Static personal portfolio built with **Vite**, **React**, **TypeScript (strict)**, **Tailwind CSS v4**, **GSAP + ScrollTrigger**, **Lenis**, **Three.js / React Three Fiber**, and self-hosted **@fontsource** fonts (`Bricolage Grotesque` and `Figtree`). Designed for deployment exclusively on **GitHub Pages** (`https://raksheethkj.github.io/`).

## Local setup

```bash
npm ci
npm run dev
```

### Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start the local Vite development server |
| `npm run typecheck` | Run strict TypeScript check (`tsc -b --noEmit`) |
| `npm run lint` | Run ESLint across the repository |
| `npm run build` | Build the static production bundle into `dist/` |
| `npm run preview` | Preview the production `dist/` bundle locally |

## Replacing images & favicon

All site images live in `public/images/`. Until a file is added, `SmartImage` reserves its fixed aspect ratio and shows a themed placeholder labelled with the filename and recommended dimensions (the optional hero backdrop stays hidden while missing).

| File path | Recommended size | Where it appears |
| :--- | :--- | :--- |
| `public/images/banner.webp` | Wide landscape (e.g. `1920 × 1080`) | Hero depth-parallax backdrop (hidden while missing) |
| `public/images/profile.webp` | `640 × 800` (`4:5`) | Hero arched portrait frame |
| `public/images/sales-pipeline.png` | `1200 × 800` (`3:2`) | Project 1 panel and detail sheet |
| `public/images/mullai-medicals.png` | `1200 × 800` (`3:2`) | Project 2 panel and detail sheet |
| `public/images/sales-analysis.png` | `1200 × 800` (`3:2`) | Project 3 panel and detail sheet |
| `public/images/og.png` | `1200 × 630` | Open Graph / Twitter social preview (`https://raksheethkj.github.io/images/og.png`) |
| `public/favicon.svg` | Vector (`64 × 64` viewBox) | Browser tab icon |

### Adding a resume PDF

1. Check the PDF before committing to make sure it contains **no phone number or private metadata**.
2. Place it in `public/` (for example `public/resume.pdf`).
3. Set `resumeUrl` and `resumeFileName` under `profile` in `src/content.ts`:
   ```ts
   resumeUrl: 'resume.pdf',
   resumeFileName: 'K-J-Raksheeth-Resume.pdf',
   ```
   Asset URLs are resolved automatically through `import.meta.env.BASE_URL` via `src/lib/assetUrl.ts`. While `resumeUrl` is omitted, the **Download resume** buttons stay hidden.

## Editing content (`src/content.ts`)

All visible text, links, skills, projects, education, and courses live in **`src/content.ts`**.

- **Do not** add phone numbers, invented metrics, testimonials, awards, fake dates, or skill percentages.
- **Projects:** `link` is optional. Omit it when a project has no public repository (the link button hides automatically).
- **Courses:** `certificateUrl` is optional. Omit it until a verified certificate URL is ready (the link hides automatically).
- **Skills ↔ Projects attribution:** `SkillsSection` derives **"Used in"** links strictly from matching entries in `content.projects` (with `Excel` aliased to `Microsoft Excel`, and explicit `SQL` mentions matched for `Sales Data Pipeline`). Categories with no matching project hide the attribution row automatically.
- **Themes:** Light (`#E6EBF2` / `#16202E` / `#2457E6` / `#F2A31B`) and dark (`#0F1A2E` / `#EAF0F8` / `#7EA2FF` / `#FFB93D`) tokens live in `src/styles/index.css`. The warm accent is reserved for the travelling data record and large shapes, never small text on light.

## Deploying to GitHub Pages

This site is configured with `base: '/'` in `vite.config.ts` for the user site repository **`raksheethKJ.github.io`** and deployed by [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) on push to **`main`**.

1. Create a **public, empty** GitHub repository named `raksheethKJ.github.io` (do not add a README, license, or `.gitignore`).
2. Push this repo on the `main` branch:
   ```bash
   git branch -M main
   git remote add origin https://github.com/raksheethKJ/raksheethKJ.github.io.git
   git push -u origin main
   ```
3. In GitHub, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
4. Wait for the **Deploy to GitHub Pages** workflow to finish under the **Actions** tab. Every push to `main` runs `npm ci`, `npm run typecheck`, `npm run lint`, and `npm run build` — any failure stops deployment.

Direct section URLs such as `https://raksheethkj.github.io/#projects` resolve via `index.html` and scroll to the target section once fonts and images settle; unknown paths serve `public/404.html`.
