# LMS SMK Citra Negara (LMSCN)

Learning Management System untuk SMK Citra Negara, dibangun dengan
Next.js 14 (App Router), MongoDB/Mongoose, NextAuth, Cloudinary, dan
Tailwind CSS.

## Fitur dan peran

Peran yang didukung: **superadmin**, **admin**, **guru**, **siswa**,
**kepsek**, dan **kurikulum**. Setiap peran punya dashboard sendiri di
`/dashboard/<peran>`.

- **Superadmin & admin**: mengelola akun (admin, guru, siswa, kepsek,
  kurikulum), kelas, dan mata pelajaran, termasuk import guru/siswa
  dari file Excel.
- **Guru**: mengelola materi, tugas, dan asesmen/ujian (termasuk import
  soal dari file Word), menilai pengumpulan tugas dan jawaban esai,
  serta melihat dan mengekspor nilai.
- **Siswa**: melihat materi, mengumpulkan tugas, dan mengerjakan
  asesmen.
- **Kepsek & kurikulum**: memantau nilai dan mengunduh laporan/data.

Unggahan PDF baru disimpan di Cloudinary sebagai aset *authenticated*
dan diunduh lewat URL bertanda tangan yang berlaku singkat; PDF lama
yang tersimpan di GridFS MongoDB tetap bisa disajikan.

## Prasyarat

- Node.js 18.17 atau lebih baru (disarankan LTS) dan npm
- MongoDB (lokal atau MongoDB Atlas)
- Akun Cloudinary (untuk unggahan PDF)

## Setup

1. Install dependency:

   ```bash
   npm ci
   ```

2. Salin `.env.example` menjadi `.env.local`, lalu isi nilainya:

   ```bash
   cp .env.example .env.local
   ```

   Variabel yang dibutuhkan:

   | Variabel | Keterangan |
   | --- | --- |
   | `MONGODB_URI` | Connection string MongoDB/Atlas |
   | `NEXTAUTH_SECRET` | String acak panjang, mis. hasil `openssl rand -base64 32` |
   | `NEXTAUTH_URL` | URL aplikasi, mis. `http://localhost:3000` saat development |
   | `CLOUDINARY_CLOUD_NAME` | Dari Cloudinary Dashboard |
   | `CLOUDINARY_API_KEY` | Dari Cloudinary Dashboard |
   | `CLOUDINARY_API_SECRET` | Dari Cloudinary Dashboard |
   | `SUPERADMIN_NAME` | Nama super admin pertama (hanya untuk seed) |
   | `SUPERADMIN_EMAIL` | Email super admin pertama (hanya untuk seed) |
   | `SUPERADMIN_PASSWORD` | Password super admin pertama (hanya untuk seed) |

   Jangan commit `.env.local` atau membagikan nilai rahasia di atas.

## Membuat akun Super Admin

Isi `SUPERADMIN_NAME`, `SUPERADMIN_EMAIL`, dan `SUPERADMIN_PASSWORD` di
`.env.local`, lalu jalankan:

```bash
npm run seed:superadmin
```

Script ini idempotent: menjalankan ulang dengan email yang sama akan
memperbarui nama dan password akun super admin tersebut. Setelah bisa
login sebagai superadmin, akun peran lain dapat dibuat dari dashboard.
Pertimbangkan mengosongkan `SUPERADMIN_PASSWORD` di `.env.local` setelah
seed selesai.

## Seed semua akun (NIS/NIP acak)

```bash
npm run seed:semua
```

Membuat akun demo semua peran (superadmin, admin, kepsek, kurikulum,
12 guru, dan 5 siswa per kelas contoh) dengan NIS/NIP acak, sekaligus
mengisi NIS/NIP acak ke akun lama yang belum punya. Login siswa memakai
NIS, guru/pegawai memakai NIP. Password akun demo dari env
`SEED_PASSWORD` (default `123`) dan daftar NIS/NIP dicetak di terminal.

Untuk menghapus SEMUA akun lama lalu membuat ulang dari nol:

```bash
npm run seed:semua -- --reset-akun
```

Hati-hati: mode reset menghapus seluruh akun di database yang ditunjuk
`MONGODB_URI`. Data materi/tugas/asesmen tidak ikut terhapus.

## Menjalankan aplikasi

Development:

```bash
npm run dev
```

Buka <http://localhost:3000>, lalu login di `/login`.

Production:

```bash
npm run build
npm run start
```

## Struktur singkat

```
app/          Halaman (App Router) dan API route di app/api/
components/   Komponen UI bersama
lib/          Auth, koneksi MongoDB, Cloudinary, dan helper lain
models/       Skema Mongoose (akun per peran, kelas, mapel, materi,
              tugas, asesmen, jawaban, dan lain-lain)
scripts/      Script seed/pemeliharaan yang dijalankan manual
public/       Aset statis
```

## Deployment

Panduan menyiapkan MongoDB Atlas, Cloudinary, dan deploy ke Vercel ada
di [DEPLOYMENT.md](DEPLOYMENT.md).
