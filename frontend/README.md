# EduMind AI — Frontend (Next.js 16 + React 19 + Tailwind CSS v4)

Production frontend for **EduMind AI**, an ML-powered student performance prediction and personalized learning platform.

## Architecture

- Communicates **only** with the FastAPI main backend (`NEXT_PUBLIC_API_URL`, e.g. `https://edumind-ai-backend-fckd.onrender.com`).
- Never calls the ML inference service directly from the browser.
- Authentication uses Bearer JWT tokens issued by `POST /api/v1/auth/login`.

## Local Development

1. Install dependencies:

```bash
cd frontend
npm install
```

2. Configure environment variables:

```bash
cp .env.example .env.local
```

Ensure `.env.local` sets:

```env
NEXT_PUBLIC_API_URL=https://edumind-ai-backend-fckd.onrender.com
```

3. Run the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Quality Checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Vercel Deployment & Required Backend CORS

1. Set **Root Directory** to `frontend` in Vercel.
2. Add Environment Variable:
   - `NEXT_PUBLIC_API_URL=https://edumind-ai-backend-fckd.onrender.com`
3. Update `FRONTEND_ORIGINS` on the Render FastAPI backend (`edumind-ai-backend-fckd`) to include the production Vercel domain (comma-separated):
   - `FRONTEND_ORIGINS=https://edumind-ai-psi.vercel.app,http://localhost:3000`
   - Optional for Vercel preview deployments: `CORS_ORIGIN_REGEX=^https://edumind-ai-.*\.vercel\.app$`
4. Do **not** put secrets in `NEXT_PUBLIC_*` variables.
