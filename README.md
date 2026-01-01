# Citecraft - AI Visibility Tracker

**Production-grade SaaS to track Brand Visibility in LLM responses.**

## Setup

1.  **Prerequisites**:

    - Node.js 18+
    - Docker Desktop (for PostgreSQL & Redis)

2.  **Environment Variables**:
    Copy `.env.example` to `.env.local` (created automatically on first run if missing, but see below).

    ```bash
    DATABASE_URL="postgresql://citecraft:password@localhost:5432/citecraft_db"
    REDIS_URL="redis://localhost:6379"
    GEMINI_API_KEY="your_key_here"
    ```

3.  **Install & Run**:
    ```bash
    npm install
    docker-compose up -d
    npx prisma db push
    npm run dev
    ```

## Architecture

- **Frontend**: Next.js 15 (App Router), Tailwind, Shadcn/UI
- **Backend**: Next.js Server Actions
- **Queue**: BullMQ (Redis)
- **AI**: Google Gemini (via `lib/ai/gemini.ts`)

## License

Proprietary.
