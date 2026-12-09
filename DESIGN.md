# DESIGN.md — LMS SMK Citra Negara

Arah desain ini ditulis dari keputusan jap yang sudah disetujui. antislop hanya
memakai arah ini sebagai filter, bukan sebagai penghias. Tanpa arah ini,
hasilnya akan jadi steril dan monoton.

## Identitas

- Produk: LMS SMK Citra Negara, portal pembelajaran.
- Pengguna: siswa, guru, admin, kepsek, kurikulum, super admin.
- Pekerjaan utama tiap layar: masuk dan kerja. Aksi utama ada di hero dan di
  kepala tiap dashboard.

## Palet

- Burgundy `#7A0C28` sebagai warna utama: hero, sidebar, teks gelap.
  Alasan: warna identitas sekolah, satu warna utama supaya mata langsung
  tahu ini portal Citra Negara.
- Putih `#FFFFFF` sebagai satu-satunya warna latar dan kartu.
  Alasan: latar bersih supaya burgundy dan emas yang bicara, bukan krem
  pastel.
- Emas `#C9A227` hanya untuk aksi utama (satu sampai dua per layar).
  Alasan: mata pengguna langsung tertuju ke tombol yang harus ditekan.
- Warna lain hanya pemanis kecil: titik, ikon, dan label status
  (biru `#3B82F6`, hijau `#22C55E`, oranye `#F59E0B`, merah `#EF4444`).
  Alasan: membedakan mapel dan status tanpa menambah warna utama.

## Tipografi

- Display: Plus Jakarta Sans, lalu Space Grotesk. Alasan: grotesk yang
  tegas dan mudah dibaca untuk judul sekolah, bukan monospace terminal.
- Body: Plus Jakarta Sans, lalu Inter.
- Judul memakai ukuran yang berbeda-beda dengan sengaja: satu baris besar,
  baris berikut lebih kecil dan lebih ringan. Alasan: hierarki harus
  terlihat dari ukuran, bukan dari satu ukuran yang sama di semua tempat.

## Radius

- Aksi utama berbentuk pill (`rounded-full`). Alasan: satu radius besar
  pada CTA utama terbaca sebagai keputusan, bukan default.
- Kartu, input, dan tombol lain `8px`. Alasan: radius yang sama untuk
  semua elemen lain supaya pill CTA tetap jadi satu-satunya yang menonjol.

## Suasana

- Modern, hidup, tidak kaku, tidak datar seperti hasil AI.
- Playful tapi dikurangi: sudut membulat dan aksen kecil boleh, kartu
  miring tidak boleh.
- Satu titik fokus per layar: hero punya satu judul dan satu aksi emas,
  tiap dashboard punya satu sorotan (spotlight) dan sisanya mengalah.
- Motif identitas: garis emas pendek di bawah sorotan, dan panel
  Cylinder Carousel yang berputar. Keduanya hanya muncul di momen kunci,
  bukan di semua tempat.

## Dial (antislop Part 3)

> Reading this as: an LMS app screen for siswa, guru, admin, kepsek, and
> kurikulum, in a burgundy school-portal language, dial ENERGY 2 / RHYTHM 3 /
> MOTION 2.

- ENERGY 2: menyapa dengan jelas tapi tidak berteriak. Hero besar dan
  tegas, bukan halaman agensi yang eksperimental.
- RHYTHM 3: tiap bagian berubah susunannya. Hero tetap satu kolom di
  tengah (layout landing dipertahankan) tapi diisi supaya tidak sepi:
  garis emas di atas judul, jarak antar elemen bervariasi, deret kecil
  isi portal, dan penanda silinder. Peran bertingkat, dashboard punya
  satu sorotan lalu daftar. Tidak ada dua bagian yang memakai pola yang
  sama persis.
- MOTION 2: transisi di setiap ganti halaman, bukan hanya hover.
  Cylinder Carousel 0,6 detik dari landing ke login (CSS saja, tanpa
  library), clip-path reveal 0,4 detik dan stack momentum di halaman
  lain. Semua animasi berhenti total kalau pengguna meminta
  `prefers-reduced-motion`.

## Aturan yang tidak boleh dilanggar

- Jangan tambah fitur baru. Hanya ganti tampilan dari fitur yang sudah
  ada: landing, login, dashboard per peran (materi, tugas, asesmen,
  nilai, kelas, mapel, akun, profil, unduh data).
- Jangan pakai "Kelas hari ini" atau jadwal. Itu butuh input jadwal baru.
- Jangan pakai pilih minat atau charging points.
- Jangan buat angka, testimoni, atau klaim baru. Angka yang tampil harus
  dari API.
- Hero landing transparan, tanpa kotak di tengah. Tidak ada tombol Masuk
  di kanan atas landing. Satu-satunya tombol Masuk di landing adalah
  CTA emas di hero.
- Landing dipertahankan, tidak dirombak total (koreksi jap 2026-12-09:
  landing sudah bagus, cuma terlalu sepi). Yang ditambah hanya isi
  supaya hidup: garis emas, deret isi portal, penanda silinder, dan
  peran yang bertingkat. Rombakan besar ada di dashboard dan halaman
  dalam yang kaku.
- Mode gelap harus berfungsi: teks burgundy dan teks redup dipetakan ke
  teks terang di atas latar gelap, input putih jadi gelap di mode gelap.
- Mobile dulu: satu kolom, target sentuh minimal 48px, sidebar jadi
  bottom nav dan hamburger di hape.
