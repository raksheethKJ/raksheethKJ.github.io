STACK: Vite, React, TypeScript (strict), Tailwind CSS, shadcn CLI, React Bits (TS-TW variants), GSAP with ScrollTrigger and @gsap/react, Lenis, three with @react-three/fiber and drei. Use mutually compatible stable versions, pin them, commit the lockfile. Ask before adding any other library.

CONTENT: All text lives in src/content.ts. Never invent experience, numbers, testimonials, awards, links or skill percentages. Never show a phone number. If something is missing, hide that element and tell me.

DESIGN: Must feel hand-directed, not like a template. No purple-to-blue gradients, no grid of identical rounded cards, no emoji icons, no all-caps eyebrow labels, no fade-up on every block, no skill progress bars.

MOTION AND STABILITY:
- Animate only transform and opacity unless there is a written reason.
- One smooth scroll instance (Lenis) driven by the GSAP ticker. No second scroll library or instance, including inside copied components.
- At most one heavy WebGL scene rendering at a time; every canvas pauses when offscreen or when the tab is hidden.
- Every GSAP effect uses useGSAP with a scope so it cleans up under StrictMode.
- Never keep per-frame or scroll values in React state. Use refs.
- Content must be visible if JavaScript animation fails. Set hidden start states in JS, never permanently in CSS.
- Pause loops and rendering when offscreen or when the tab is hidden.
- Respect prefers-reduced-motion: no scrubbing, particles or parallax; show a static version with the same content.

QUALITY: After each task run tsc --noEmit, eslint and vite build, fix every error and warning, then test in the browser at 360px, 768px and 1440px in both themes. Report what you checked and what you could not check. Do not claim something works without testing it. Do not silence errors with any or ts-ignore.

PROCESS: Change only what the current task needs. Do not rewrite working files. End each task with a git commit.
