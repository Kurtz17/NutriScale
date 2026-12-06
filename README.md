# NutriScale
NutriScale is a smart nutrition and health management web application designed to help users understand their nutritional condition, receive personalized food recommendations, and access healthy food products through an integrated marketplace.

The platform combines health assessment, AI-assisted nutrition insights, meal planning, marketplace features, shopping cart, checkout, payment flow, order history, and admin management into one complete application.

NutriScale supports multiple health profiles, including general users, children under five, pregnant women, and post-operation patients. By adapting recommendations to each user's condition, NutriScale helps make nutrition guidance more accessible, practical, and relevant for daily decision-making.

## Development Team

| No. | Name | Student ID | Role |
| --- | --- | --- | --- |
| 1 | Muhammad Zahran Muntazar | 140810230014 | Project Manager |
| 2 | Raymond Frans Dodi Situmorang | 140810230030 | Back End |
| 3 | Muhammad Faiz Muzaki | 140810230044 | Front End |
| 4 | Theophilus Samuel Ghozali | 140810230054 | Back End |
| 5 | Arya Muhammad Rafi Raharjo | 140810230072 | Front End |

## Purpose

NutriScale was developed to support better nutrition awareness and healthier food choices through an accessible digital platform. The application helps users record essential health information, understand their nutritional status, and receive recommendations based on their profile and needs.

This goal aligns with Sustainable Development Goal 2: Zero Hunger, especially in improving nutrition and promoting access to safe, nutritious, and sufficient food.

NutriScale contributes by encouraging informed dietary decisions, supporting vulnerable health groups, and connecting users with healthier food options.

## Main Features

1. **Health Assessment**
   - A step-by-step assessment form that collects user health data, including basic information, anthropometric data, activity level, health goals, and special conditions.

2. **Special Condition Profiles**
   - Supports general users, children under five, pregnant women, and post-operation patients.

3. **Health Dashboard**
   - The dashboard displays important health and nutrition information, such as: nutritional status, calorie needs, AI insights, health tips, and recommended meal plans.

4. **AI Recommendations**
   - NutriScale provides personalized nutrition narratives and food recommendations based on the user's health profile and assessment results.

5. **Healthy Food Marketplace**
   - The marketplace allows users to browse healthy food products with features such as: search, category filters, calorie information, prices, and shopping cart functionality.

---

## Tech Stack

| Category | Technology |
| --- | --- |
| Front End | Next.js, React, TypeScript, Tailwind CSS |
| Back End | Next.js API Routes / Server Actions |
| Database | PostgreSQL, Prisma ORM |
| Authentication | Better Auth, Google OAuth |
| AI Service | FastAPI-based Recommendation Engine |
| Payment Gateway | Midtrans |
| Testing | Vitest, Playwright |
| Deployment | Vercel / Railway |
| Version Control | Git, GitHub |

---

## Menjalankan NutriScale secara lokal

Gunakan Git, Node.js 24 (dengan npm), Python 3.11, dan Docker dengan Compose v2. Docker menjalankan PostgreSQL dan Mailpit. Next.js dan FastAPI berjalan langsung di laptop.

### 1. Ambil baseline dan siapkan konfigurasi

```sh
git clone --branch uas-baseline https://github.com/Kurtz17/NutriScale.git
cd NutriScale
```

Salin `.env.example` ke `.env` dengan `Copy-Item .env.example .env` di PowerShell atau `cp .env.example .env` di macOS/Linux. Nilai contoh sudah cocok dengan layanan lokal. Untuk checkout yang sudah punya `.env` berisi konfigurasi lain, gunakan clone baru agar database lokal terpisah dari database yang biasa dipakai.

### 2. Siapkan database dan data contoh

Jalankan dari root repositori.

```sh
docker compose up -d --wait
npm ci
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed:demo
```

Seed demo mengisi katalog makanan dan membuat dua akun terverifikasi. Perintah ini bisa dijalankan ulang di database lokal `nutriscale_demo` tanpa menghapus data.

| Peran | Email | Kata sandi |
| --- | --- | --- |
| Pengguna | `demo@nutriscale.test` | `nutriscale-demo-user` |
| Admin | `admin@nutriscale.test` | `nutriscale-demo-admin` |

### 3. Jalankan Next.js dan FastAPI

Di terminal pertama, jalankan Next.js dan tunggu sampai aplikasi siap.

```sh
npm run dev -- --hostname 127.0.0.1
```

Buka `http://localhost:3000/api/products` dan tunggu sampai daftar produk muncul. Permintaan pertama bisa memicu kompilasi Next.js. Setelah katalog siap, buat virtual environment Python dan jalankan FastAPI di terminal kedua. Jalankan dari root repositori agar kedua aplikasi membaca `.env` yang sama.

**Windows PowerShell**

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r ai_recommendation/requirements-api.txt
.\.venv\Scripts\python.exe -m uvicorn api:app --app-dir ai_recommendation --env-file .env --host 127.0.0.1 --port 8000
```

**macOS/Linux**

```sh
python3.11 -m venv .venv
.venv/bin/python -m pip install -r ai_recommendation/requirements-api.txt
.venv/bin/python -m uvicorn api:app --app-dir ai_recommendation --env-file .env --host 127.0.0.1 --port 8000
```

### 4. Coba alur demo

- Buka `http://localhost:3000`, masuk sebagai pengguna, isi Health Assessment, lalu cek bahwa rekomendasi menu muncul di Health Dashboard. Kalau menu kosong, buka `http://127.0.0.1:8000/` dan cek bahwa `models_loaded` bernilai `true`. Mulai ulang FastAPI setelah Next.js dan katalog siap bila perlu.
- Buka Marketplace, tambahkan produk ke keranjang, lalu lanjut ke checkout. Untuk dashboard pengelolaan, masuk sebagai admin dan buka `/admin/dashboard`.
- Untuk mencoba pendaftaran atau reset kata sandi, buka kotak masuk Mailpit di `http://127.0.0.1:18025`.
- Rekomendasi makanan dan narasi bawaan berjalan dengan konfigurasi lokal. Isi `GEMINI_API_KEY` untuk narasi Gemini, kredensial Google OAuth untuk login Google, dan konfigurasi Supabase Storage untuk unggah foto profil.
- Untuk membuka Midtrans Snap interaktif, isi `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, dan `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY` dengan kredensial **sandbox**. Untuk menguji tampilan dan respons pembayaran dengan mock, jalankan `npx playwright install chromium` sekali, lalu `npm run test:e2e -- tests/e2e/payment.spec.ts`.

Untuk berhenti, tekan Ctrl+C di kedua terminal, lalu jalankan `docker compose stop`. Data PostgreSQL tetap tersedia saat layanan dijalankan lagi.

---


## Deployment

NutriScale is available online through the deployed web application.

Application URL:

```text
nutrimatch.my.id
```

---

## Disclaimer

NutriScale provides nutrition-related recommendations based on user input and system analysis. The information generated by the application should be used as general guidance only and should not be considered a substitute for professional medical advice.