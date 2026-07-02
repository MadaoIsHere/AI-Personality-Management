# Daily Ledger — AI Personal Daily Management

Aplikasi web manajemen produktivitas harian bertenaga AI. Frontend Next.js + shadcn/ui,
backend NestJS + Prisma + PostgreSQL, terintegrasi dengan Google Gemini API.

## Struktur Proyek

```
ai-personal-daily-management/
├── backend/          # NestJS REST API
│   ├── src/
│   │   ├── auth/            # Register, login, JWT
│   │   ├── users/           # Profil, ganti password, settings
│   │   ├── dashboard/       # Ringkasan dashboard
│   │   ├── tasks/           # CRUD tugas
│   │   ├── goals/           # Goals & habits
│   │   ├── notes/           # Catatan
│   │   ├── calendar/        # Jadwal/kalender
│   │   ├── analytics/       # Statistik & insight
│   │   ├── notifications/   # Notifikasi
│   │   ├── gemini/          # Integrasi Google Gemini AI
│   │   ├── database/        # Prisma service/module
│   │   ├── common/          # Filter, interceptor, guard, decorator
│   │   └── config/          # Konfigurasi environment
│   └── prisma/
│       ├── schema.prisma
│       └── seed.ts
├── frontend/         # Next.js App Router
│   ├── app/                 # 12 halaman (login, register, dashboard, dst)
│   ├── components/          # UI components (shadcn-style) + layout
│   ├── services/             # API client per modul
│   ├── hooks/                # useAuth, useToast (zustand)
│   ├── types/                 # Shared TypeScript types
│   └── lib/
└── docs/
```

## 1. Setup Database (PostgreSQL gratis)

Pilih salah satu:

**Opsi A — Supabase (rekomendasi)**
1. Buat project baru di https://supabase.com
2. Buka Project Settings → Database → Connection string → mode **Transaction** (pgbouncer) untuk `DATABASE_URL`
3. Salin connection string, contoh:
   `postgresql://postgres.xxxx:[PASSWORD]@aws-0-region.pooler.supabase.com:6543/postgres?pgbouncer=true`

**Opsi B — Neon**
1. Buat project di https://neon.tech
2. Salin connection string dari dashboard (format `postgresql://user:pass@host/db?sslmode=require`)

## 2. Setup Google Gemini API

1. Buka https://aistudio.google.com/app/apikey
2. Buat API key baru (gratis, ada kuota harian)
3. Simpan sebagai `GEMINI_API_KEY`

## 3. Menjalankan Backend

```bash
cd backend
cp .env.example .env
# Isi DATABASE_URL, JWT_SECRET, GEMINI_API_KEY di .env

npm install
npx prisma generate
npx prisma migrate dev --name init
npm run seed        # opsional: data contoh (login: demo@dailyledger.app / Password123!)
npm run start:dev
```

Backend berjalan di `http://localhost:4000/api/v1`

## 4. Menjalankan Frontend

```bash
cd frontend
cp .env.local.example .env.local
# Pastikan NEXT_PUBLIC_API_URL mengarah ke backend

npm install
npm run dev
```

Frontend berjalan di `http://localhost:3000`

## 5. Fitur AI (Gemini)

Semua fitur AI dapat diakses di halaman **AI Assistant**:
- **AI Chat Assistant** — chat bebas seputar produktivitas
- **Smart Daily Planner** — AI menyusun rencana harian dari tugas & jadwal
- **Task Prioritization** — AI merekomendasikan prioritas tugas
- **Productivity Analysis** — insight produktivitas 14 hari terakhir
- **Habit & Goal Recommendation** — rekomendasi habit dari goal aktif
- **Weekly Summary** — ringkasan mingguan yang memotivasi

## Keamanan

- Password di-hash dengan bcrypt (12 rounds)
- Autentikasi JWT (7 hari default, bisa diubah di `.env`)
- Validasi input dengan `class-validator` di setiap DTO
- Rate limiting global (100 request/menit) via `@nestjs/throttler`
- Helmet untuk HTTP security headers
- CORS dibatasi ke `FRONTEND_URL`

## Catatan Deploy

- Backend: Railway, Render, atau Fly.io (gratis tier tersedia)
- Frontend: Vercel (gratis, native Next.js support)
- Database: Supabase/Neon free tier cukup untuk development & demo
- Pastikan `FRONTEND_URL` di backend dan `NEXT_PUBLIC_API_URL` di frontend diperbarui ke URL production saat deploy
