# Ryco Spices — Internal Operations Portal (Monitoring Pasok & Request Sample)

Aplikasi internal pendamping storefront ekspor **Ryco Spices** (`https://web-spice.vercel.app/`) untuk mengelola **Monitoring Pasok Komoditas** dan **Tracking Request Sample Buyer** dengan implementasi **JWT Authentication + Keamanan Dasar** (Tugas Pekan 11 — Pemrograman Web).

## Tech Stack
- **Backend:** NestJS, TypeORM, PostgreSQL, `bcrypt`, `@nestjs/jwt`, `helmet`, `@nestjs/throttler`, `class-validator`
- **Frontend:** React, Vite, TypeScript, Tailwind CSS
- **Database:** PostgreSQL (`ryco_ops_db`)

## Fitur Utama & Keamanan Dasar
1. **Registrasi & Login dengan `bcrypt`** — Password di-hash dengan salt rounds 10 sebelum disimpan ke tabel `users` PostgreSQL dan tidak pernah dikembalikan di response API.
2. **JWT Authentication (`accessToken`)** — Login menerbitkan JWT; frontend melampirkan header `Authorization: Bearer <token>` pada setiap request ke endpoint privat.
3. **Proteksi Endpoint dengan `JwtAuthGuard`** — Seluruh endpoint `/api/auth/me`, `/api/supplies`, dan `/api/sample-requests` menolak akses tanpa token atau dengan token tidak valid dengan HTTP **`401 Unauthorized`**.
4. **Keamanan Dasar Tambahan:**
   - **Security Headers (`helmet`):** Memasang header keamanan HTTP (`X-Content-Type-Options`, `X-Frame-Options`, `Content-Security-Policy`, `Referrer-Policy`, dll.).
   - **Rate Limiting (`@nestjs/throttler`):** Membatasi `POST /api/auth/login` maksimal **5 percobaan per 60 detik** per IP (mengembalikan **`429 Too Many Requests`** jika terlampaui).
   - **Mitigasi Ancaman Web:** SQL Injection (TypeORM parameterized queries + `ValidationPipe`), XSS (React auto-escaping + Helmet), dan CSRF (autentikasi via header `Authorization: Bearer`, bukan cookie otomatis).

## Struktur Proyek
```text
ryco-spices-ops-week11/
├── backend/       # NestJS REST API + TypeORM + JWT Auth + Helmet + Throttler
└── frontend/      # React + Vite + Tailwind CSS (UI Portal Internal Ryco Spices)
```

## Cara Menjalankan Lokal

### 1. Database PostgreSQL
```bash
psql -h localhost -U postgres -c "CREATE DATABASE ryco_ops_db;"
```

### 2. Backend (NestJS — Port 3000)
```bash
cd backend
cp .env.example .env
npm install
npm run seed          # Opsional: isi data awal 4 komoditas, 3 sample request & akun demo
npm run start:dev
```
Akun demo hasil seed: `rina@rycospices.com` / `ryco2026` (atau daftar akun staf baru lewat halaman Register).

### 3. Frontend (React Vite — Port 5173)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Buka `http://localhost:5173`.
