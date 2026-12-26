# Folio · Full Stack Open Next.js

AI-generated study implementation using OpenAI Codex. Review the [course guidance](https://courses.mooc.fi/org/uh-cs/courses/full-stack-open-nextjs/chapter-1) and reproduce the exercises independently before assessment.

Tests and configuration from [fullstack-hy2020/next-js-tests](https://github.com/fullstack-hy2020/next-js-tests). CI uses an isolated PostgreSQL service instead of persistent database secrets. Never enable testing routes against real data.

## Run locally

Use Node.js 24 and PostgreSQL 17. Run `npm ci`, then set DATABASE_URL, NEXTAUTH_SECRET and NEXTAUTH_URL in .env.local. Use a dedicated development database and a randomly generated secret. Use http://localhost:3000 for the local URL.

Run `npm run db:migrate` then `npm run dev`. To check the build use `npm run typecheck` and `npm run build`. Only run `npm run test:e2e` against an empty disposable database with ENABLE_TEST_ROUTES=true and Chromium installed via `npx playwright install chromium`. Tests erase data. Production always denies these routes.

## Panduan latihan

- Chapter 2 — Bandingkan /blogs dengan /blogs?filter=React. Ikuti parameter filter sampai ke kueri. Coba ubah urutan berdasarkan jumlah suka.
- Chapter 3 — Baca db/schema.ts lalu bandingkan dengan SQL di drizzle/. Periksa bagaimana satu pengguna memiliki banyak blog dan bagaimana pasangan pengguna dan blog dibatasi agar unik.
- Chapter 4 — Coba daftar dengan dua kata sandi berbeda. Ikuti alur dari Editor ke Server Action. Tambah blog lalu periksa daftar baca. Coba buat token baru dan pastikan token lama ditolak oleh GET /api/me. Jangan membagikan token.

The app uses a PostgreSQL transaction to save a blog and its first reading-list entry together. The API exposes only the authenticated user's public profile fields.
