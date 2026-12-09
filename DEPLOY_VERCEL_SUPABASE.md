# Panduan Deployment StatPython ke Supabase & Vercel

Proyek **StatPython** mendukung dua mode operasi:
1. **Mode Demo Lokal (`localStorage`)** — Berjalan otomatis apabila variabel lingkungan Supabase belum diisi. Cocok untuk pratinjau cepat.
2. **Mode Cloud Live (Supabase PostgreSQL)** — Menyimpan data kelas, kurasi topik, pemilihan kelompok atomik maks. 4 murid, skrip Python, grafik, infografis, *peer review*, dan nilai guru secara daring dan persisten.

---

## Langkah 1 — Menyiapkan Basis Data di Supabase

1. Buka [https://supabase.com](https://supabase.com), masuk, lalu klik **New Project** (pilih region terdekat, misalnya `Singapore`).
2. Setelah proyek aktif, buka menu **SQL Editor** → **New Query**.
3. Salin seluruh isi berkas `supabase/schema.sql`, tempelkan, lalu klik **Run**.
4. Buka tab query baru, salin seluruh isi berkas `supabase/seed.sql`, tempelkan, lalu klik **Run** untuk mengisi data awal demo (Pak Aris Wibowo, Kelas 10A/10B/10C, Tema Bab 10, dan Kelompok 3).
5. Buka **Project Settings → API** (atau **Connect**), lalu catat dua nilai berikut:
   - `Project URL` → untuk `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → untuk `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## Langkah 2 — Pengujian Lokal di Komputer

1. Salin `.env.example` menjadi `.env.local` di folder `e:\Skripsi\media\statpython\`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...
   ```
2. Jalankan perintah berikut di PowerShell:
   ```powershell
   cd e:\Skripsi\media\statpython
   npm.cmd install
   npm.cmd run dev
   ```
3. Buka `http://localhost:3000`. Di bagian bawah sidebar, pastikan indikator berstatus **Supabase Live**.

---

## Langkah 3 — Deploy ke Vercel

### Opsi A — Melalui GitHub (Direkomendasikan)
1. Push folder `e:\Skripsi\media\statpython` ke repositori GitHub.
2. Buka [https://vercel.com](https://vercel.com) → **Add New Project** → pilih repositori tersebut.
3. Pada **Root Directory**, arahkan ke folder proyek jika disimpan dalam monorepo (mis. `media/statpython`).
4. Pada bagian **Environment Variables**, tambahkan:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Klik **Deploy**. Dalam ~1–2 menit, tautan daring (`https://nama-proyek.vercel.app`) siap dibagikan ke guru dan peserta didik!

### Opsi B — Melalui Vercel CLI (dari PowerShell)
```powershell
cd e:\Skripsi\media\statpython
npx.cmd vercel login
npx.cmd vercel
npx.cmd vercel env add NEXT_PUBLIC_SUPABASE_URL
npx.cmd vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
npx.cmd vercel --prod
```

---

## Catatan Keamanan & Kepatuhan PR UPI No. 70/2026
- Seluruh data pribadi peserta didik dapat diekspor melalui menu **Guru → Kelola Kelas** atau **Guru → Rekap Nilai** dalam format **CSV Anonim** menggunakan `anonymous_code` (`STD-10A-001`, dst.) tanpa nama asli maupun email.
- Untuk implementasi penelitian lapangan berskala kelas penuh, aktifkan Supabase Auth dan sesuaikan kebijakan *Row Level Security* (RLS) di `supabase/schema.sql` agar siswa hanya dapat membaca/mengubah data kelompoknya masing-masing.
