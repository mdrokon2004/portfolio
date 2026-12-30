# ROKON.DEV — Into the Digital Dimension

Personal portfolio website for **MD. Rokonuzzaman Rokon** (Computer Science & Engineering Student | AI Data Annotator | Image Labeler).

![Portfolio home page](docs/screenshot.png)

- **Live Portfolio:** https://rokonuzzaman-theta.vercel.app
- **GitHub Repository:** https://github.com/mdrokon2004/portfolio

## Tech Stack
- **Framework:** Next.js (App Router) + React + TypeScript
- **Styling:** Tailwind CSS
- **3D & Motion:** Three.js, React Three Fiber, Drei, GSAP, Motion
- **Icons & Utilities:** Lucide React, `qrcode`, `pdf-lib`, `sharp`

## Local Development

```bash
npm install
node scripts/prepare-assets.mjs
npm run dev
```

Open `http://localhost:3000` in your browser.

## Quality Checks & Production Build

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Updating Content
- All verified personal info, experience, skills, projects, education, activities, certificates, and research interests are centralized in `src/data/portfolio.ts`.
- Roki's artwork is Kibo from [Pippo Mascot](https://github.com/codewithevilxd/pippo) (MIT, see `public/sprites/roki/LICENSE.txt`).
- Roki's chat answers only from local portfolio data, with no AI service: see `src/lib/roki-kb.ts` using `src/data/portfolio.ts`.
- After updating `src/data/portfolio.ts`, re-run `node scripts/prepare-assets.mjs` to regenerate the ATS-friendly PDF resume in `public/resume/`.

## Privacy & Asset Attribution
- Original unredacted certificates in `/certificates/` are excluded from Git via `.gitignore`.
- Public certificate copies in `public/certificates/` have student IDs permanently redacted.
- Official company logos belong to Genmorphics AI Solution, SME Careers, and ARC Annotation.
- All images uploaded in the Interactive AI Annotation Lab are processed locally in the browser.

## Deployment (Vercel)
1. Push the repository to GitHub (`mdrokon2004/portfolio`).
2. Import the repository in Vercel and deploy.
3. Once the live production URL is confirmed, set `NEXT_PUBLIC_SITE_URL` in Vercel environment variables (see `.env.example`) and redeploy so canonical URLs, Open Graph tags, resume links, and QR codes encode the confirmed production URL.
