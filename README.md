# JurnalProp — Prop Firm Trading Journal

Aplikasi web jurnal trading prop firm berbasis **Next.js (React + TypeScript + Tailwind CSS)**, **Express.js REST API**, dan **Supabase (PostgreSQL)**. Sudah disiapkan untuk deployment ke **Render** (backend) dan **Netlify** (frontend).

---

## Fitur Utama

1. **Dashboard Performa & Status Akun (`/`)**
   - Filter fase akun (`Semua Akun`, `Challenge`, `Funded`) dengan kalkulasi KPI real-time.
   - Kartu ringkasan: **Total Ekuitas Gabungan**, **Win Rate & Profit Factor**, dan **Sisa Drawdown Harian**.
   - Kartu status multi-akun prop firm (`FTMO 100K`, `FundedNext 50K`, `The5ers 25K`) dengan progress bar target profit / payout.
   - Grafik SVG **Kurva Ekuitas & Konsistensi** + metrik kepatuhan aturan, pair terbaik, dan sesi terbaik.
   - Tabel transaksi terbaru, modal **Catat Trade Cepat**, dan tombol **Ekspor Jurnal CSV**.
2. **Log Transaksi (`/trades`)**
   - Pencarian pair/setup/kode trade, filter akun & hasil, ringkasan win rate & net PnL, serta ekspor CSV sesuai filter.
3. **Catat Trade Baru (`/trades/new`)**
   - Form 3 bagian (Akun & Instrumen, Eksekusi & Manajemen Risiko, Setup/Psikologi/Aturan).
   - Kalkulasi live otomatis untuk **R:R**, estimasi **risiko per trade**, dan **dampak ke ekuitas**.
4. **Detail Transaksi & Review Trade (`/trades/[id]`)**
   - Diagram SVG **Peta Level Eksekusi** (Entry, SL, TP, zona profit & risiko).
   - Parameter lengkap (durasi, komisi/swap, MAE/MFE), checklist kepatuhan aturan prop firm, dan form simpan catatan review.
5. **Akun Prop Firm (`/accounts` & `/accounts/[id]`)**
   - Daftar & form tambah akun baru.
   - Halaman detail akun dengan *quick account switcher*, pelacak aturan risiko (target profit, daily DD, max total loss, min trading days), grafik SVG **Kurva Ekuitas vs Batas Aturan**, dan riwayat transaksi akun.
6. **Kalender PnL (`/calendar`)**
   - Grid bulanan 8 kolom (Sen–Min + **Ringkasan Mingguan**) dengan navigasi bulan & filter akun.
   - Klik tanggal aktif untuk melihat daftar trade di hari tersebut.
7. **Evaluasi & Setup (`/analytics`)**
   - Breakdown performa berdasarkan **Setup**, **Pair**, **Sesi**, **Emosi**, **Checklist Aturan**, dan **Grade Disiplin (`A+`–`D`)**.

---

## Struktur Proyek

```text
├── backend/              # Express.js REST API (Render)
│   ├── scripts/
│   │   └── generateSeedSql.js
│   ├── src/
│   │   ├── config/supabase.js
│   │   ├── data/seedData.js
│   │   ├── middleware/errorHandler.js
│   │   ├── routes/       # dashboard, accounts, trades, calendar, analytics
│   │   ├── services/     # store.js (Supabase + fallback demo), metrics.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/             # Next.js App Router + React + Tailwind CSS (Netlify)
│   ├── src/
│   │   ├── app/          # /, /trades, /trades/new, /trades/[id], /accounts, /accounts/[id], /calendar, /analytics
│   │   ├── components/   # AppShell, EquityCurveChart, AccountRulesChart, TradeExecutionMap, QuickLogModal
│   │   └── lib/          # api.ts, types.ts, format.ts
│   ├── netlify.toml
│   ├── tailwind.config.ts
│   ├── .env.example
│   └── package.json
├── supabase/
│   ├── schema.sql        # Skema tabel PostgreSQL + index + trigger + RLS
│   └── seed.sql          # 3 akun prop firm + 38 transaksi realistis Des 2026
├── render.yaml           # Blueprint deploy Render
├── netlify.toml          # Konfigurasi deploy Netlify (base = frontend)
└── package.json
```

---

## 1. Setup Database Supabase

1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor** dan jalankan isi file [`supabase/schema.sql`](supabase/schema.sql).
3. Selanjutnya jalankan isi file [`supabase/seed.sql`](supabase/seed.sql) untuk mengisi data awal:
   - **FTMO 100K — Phase 1**: 18 trade, Win Rate 61.1%, Net PnL `+$4,280.00` (Ekuitas `$104,280.00`)
   - **FundedNext 50K — Express**: 12 trade, Win Rate 75.0%, Net PnL `+$2,890.00` (Ekuitas `$52,890.00`)
   - **The5ers 25K — High Stakes**: 8 trade, Win Rate 50.0%, Net PnL `+$1,250.50` (Ekuitas `$26,250.50`)
   - **Total Gabungan**: 38 trade, Net PnL `+$8,420.50` (`+4.81%`), Ekuitas `$183,420.50`
4. Ambil kredensial dari **Project Settings → API**:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` *(hanya dipakai di backend Express, jangan taruh di frontend!)*

> **Catatan Mode Demo:** Jika `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` belum diisi, backend Express otomatis berjalan menggunakan data seed in-memory sehingga aplikasi tetap langsung bisa dicoba tanpa error.

---

## 2. Menjalankan Secara Lokal

### Install dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### Konfigurasi `.env`
- Salin `backend/.env.example` → `backend/.env` (isi kredensial Supabase jika ingin memakai database live).
- Salin `frontend/.env.example` → `frontend/.env.local` dengan:
  ```env
  NEXT_PUBLIC_API_URL=http://localhost:5000
  ```

### Jalankan Backend & Frontend
Terminal 1 (Express API di `http://localhost:5000`):
```bash
cd backend && npm run dev
```

Terminal 2 (Next.js di `http://localhost:3000`):
```bash
cd frontend && npm run dev
```

*(Pengguna Windows PowerShell dengan Execution Policy ketat dapat memakai `npm.cmd`.)*

---

## 3. Deploy Backend ke Render

1. Push repositori ini ke GitHub/GitLab.
2. Buka [Render](https://render.com) → **New + → Blueprint** dan pilih repositori ini. Render otomatis membaca `render.yaml`.
   - *Atau manual via **Web Service**:*
     - **Root Directory**: `backend`
     - **Build Command**: `npm install`
     - **Start Command**: `npm start`
     - **Health Check Path**: `/api/health`
3. Isi Environment Variables di Render:
   - `NODE_ENV` = `production`
   - `SUPABASE_URL` = URL proyek Supabase Anda
   - `SUPABASE_SERVICE_ROLE_KEY` = service_role key Supabase Anda
   - `CORS_ORIGIN` = URL Netlify Anda, contoh `https://jurnalprop.netlify.app`
4. Catat URL backend Render (misal `https://jurnalprop-api.onrender.com`).

---

## 4. Deploy Frontend ke Netlify

1. Buka [Netlify](https://app.netlify.com) → **Add new site → Import an existing project**.
2. Pilih repositori yang sama. Netlify otomatis membaca `netlify.toml` di root (`base = "frontend"`, plugin `@netlify/plugin-nextjs`).
3. Tambahkan Environment Variable di **Site configuration → Environment variables**:
   - `NEXT_PUBLIC_API_URL` = URL Render Anda (contoh `https://jurnalprop-api.onrender.com`, tanpa trailing slash `/`)
4. Klik **Deploy site**. Setelah live, kembali ke Render dan pastikan `CORS_ORIGIN` sudah mencantumkan domain Netlify Anda.

---

## Endpoint API Express

| Method | Endpoint | Fungsi |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check Render & status sumber data (`supabase` / `memory-demo`) |
| `GET` | `/api/dashboard?phase=all\|challenge\|funded` | Ringkasan KPI, akun, kurva ekuitas, transaksi terbaru |
| `GET` | `/api/accounts` | Daftar seluruh akun prop firm beserta metrik |
| `GET` | `/api/accounts/:idOrSlug` | Detail akun, aturan risiko, kurva ekuitas, riwayat trade |
| `POST` | `/api/accounts` | Tambah akun prop firm baru |
| `PATCH` | `/api/accounts/:idOrSlug` | Perbarui pengaturan & aturan risiko akun |
| `DELETE` | `/api/accounts/:idOrSlug` | Hapus akun prop firm beserta transaksi terkait |
| `GET` | `/api/trades` | List & filter trade (`account_id`, `outcome`, `phase`, `pair`, `session`, `search`) |
| `GET` | `/api/trades/export/csv` | Unduh jurnal transaksi dalam format CSV |
| `GET` | `/api/trades/:id` | Detail transaksi & evaluasi aturan |
| `POST` | `/api/trades` | Catat trade baru |
| `PATCH` | `/api/trades/:id` | Update catatan review / parameter trade |
| `DELETE` | `/api/trades/:id` | Hapus transaksi |
| `GET` | `/api/calendar?year=2026&month=12&account=all` | Kalender PnL bulanan & ringkasan mingguan |
| `GET` | `/api/analytics?account=all` | Evaluasi setup, pair, sesi, emosi, aturan, & grade disiplin |
| `GET` | `/api/uploads/status` | Status konfigurasi Cloudinary upload gambar |
| `POST` | `/api/uploads/image` | Upload screenshot alasan entry (`multipart/form-data`, field `file`, max 5 MB) ke Cloudinary |
| `DELETE` | `/api/uploads/image` | Hapus gambar Cloudinary berdasarkan `public_id` |
