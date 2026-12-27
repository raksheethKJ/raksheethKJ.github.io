# K J Raksheeth — Portfolio

Static personal portfolio built with **Vite**, **React**, **TypeScript (strict)**, **Tailwind CSS v4**, **GSAP + ScrollTrigger**, **Lenis**, **Three.js / React Three Fiber**, and self-hosted **@fontsource** fonts (`Bricolage Grotesque` and `Figtree`). Configured for static deployment on **Vercel** with CI checks in **GitHub Actions**.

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

All site images live in `public/images/`. `SmartImage` reserves each slot's fixed aspect ratio, tries the filename's explicit extension first (falling back across `.webp` → `.jpg` → `.png`), and shows a themed placeholder if a file is missing.

| File path | Size | Where it appears |
| :--- | :--- | :--- |
| `public/images/banner.webp` | `1920 × 1080` (`16:9`) | Hero depth-parallax backdrop (blended on cream light theme, hidden in dark mode) |
| `public/images/profile.jpg` | `640 × 800` (`4:5`) | Hero arched portrait frame |
| `public/images/sales-pipeline.png` | `1200 × 800` (`3:2`) | Project 1 panel and detail sheet |
| `public/images/mullai-medicals.png` | `1200 × 800` (`3:2`) | Project 2 panel and detail sheet |
| `public/images/sales-analysis.png` | `1200 × 800` (`3:2`) | Project 3 panel and detail sheet |
| `public/images/og.png` | `1200 × 630` | Open Graph / Twitter social preview |
| `public/images/favicon-KJ.ico` | Multi-size (`16`–`64px`) | Browser tab icon (`index.html` and `public/404.html`) |

To swap an image, overwrite the file at the same path (or update the filename in `src/content.ts` and `imageAlt` to match). The three project PNGs are currently `~1.6–1.8 MB` each; converting them to `.webp` later can reduce initial mobile download size.

### Adding a resume PDF

1. Check the PDF before committing to make sure it contains **no phone number or private metadata**.
2. Place it in `public/` (for example `public/resume.pdf`).
3. Set `resumeUrl` and `resumeFileName` under `profile` in `src/content.ts`:
   ```ts
   resumeUrl: 'resume.pdf',
   resumeFileName: 'K-J-Raksheeth-Resume.pdf',
   ```
   Asset URLs resolve through `import.meta.env.BASE_URL` via `src/lib/assetUrl.ts`. While `resumeUrl` is omitted, **Download resume** buttons stay hidden.

## Editing content (`src/content.ts`)

All visible text, links, skills, projects, education, courses, and story captions live in **`src/content.ts`**.

- **Do not** add phone numbers, invented metrics, testimonials, awards, fake dates, or skill percentages.
- **Projects:** `link` is optional. Omit it when a project has no public repository (the link hides automatically).
- **Courses:** `certificateUrl` is optional. Omit it until a verified URL is ready (the link hides automatically).
- **Skills ↔ Projects attribution:** `SkillsSection` derives **"Used in"** links strictly from matching entries in `content.projects` (with `Excel` aliased to `Microsoft Excel`, and explicit `SQL` mentions matched for `Sales Data Pipeline`). Categories with no matching project hide the attribution row automatically.
- **Themes:** Tokens live in `src/styles/index.css`:
  - **Light:** cream background `#FAF5EC`, ivory surface `#FFFDF8`, text `#12141C`, deep navy accent `#1B3B7A`, highlight `#C7361A`, mango yellow `#F2A900` (shapes/particles/record only — never small text).
  - **Dark:** background `#0A0B10`, surface `#14161F`, text `#ECEEF4`, accent `#7AA5FF`, highlight `#FF7A55`, decorative yellow `#FFD23F` (shapes/particles/record only).
  - **Story stage:** dedicated dark `#07080C` / light `#FAF5EC` palettes live in `src/scene/storyPalette.ts`.

## Continuous Integration (GitHub Actions)

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on pushes and pull requests to `main` (and manual `workflow_dispatch`) with read-only permissions (`contents: read`):

1. `npm ci`
2. `npm run typecheck`
3. `npm run lint`
4. `npm run build`

## Deploying to Vercel

This project uses `base: '/'` in `vite.config.ts` and ships [`vercel.json`](vercel.json) with `framework: "vite"`, `installCommand: "npm ci"`, `buildCommand: "npm run build"`, `outputDirectory: "dist"`, and static security headers (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`). Unknown routes serve `public/404.html` with HTTP `404`, while section hashes (`/#story`, `/#projects`, `/#contact`) resolve cleanly on `/`.

1. Push `main` to GitHub:
   ```bash
   git push origin main
   ```
2. Open the **Actions** tab on GitHub and confirm **CI** passes.
3. In [Vercel](https://vercel.com), click **Add New… → Project** and import your GitHub repository.
4. Keep the detected **Vite** settings (`npm ci`, `npm run build`, output directory `dist`). No environment variables are required.
5. Click **Deploy**.
6. After deploying, update `canonical`, `og:url`, `og:image`, and `twitter:image` in `index.html` to match your live Vercel URL or custom domain (they currently point to `https://raksheethkj.github.io/`).
7. *(Optional)* If you are no longer using GitHub Pages, set **Settings → Pages → Source** to **None** in GitHub.
