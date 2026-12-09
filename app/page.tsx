import { BookOpen, GraduationCap, Users } from "lucide-react";
import CylinderGate from "@/components/shared/CylinderGate";

const FEATURES = [
  {
    icon: GraduationCap,
    title: "Untuk Siswa",
    text: "Akses materi, kerjakan tugas dan asesmen, lalu pantau nilai dan progres belajar dalam satu tempat.",
  },
  {
    icon: BookOpen,
    title: "Untuk Guru",
    text: "Kelola materi, tugas, dan asesmen kelas, serta rekap nilai siswa tanpa berkas yang berserakan.",
  },
  {
    icon: Users,
    title: "Untuk Pengelola",
    text: "Kelola akun, kelas, dan mata pelajaran, serta unduh rekap data sekolah untuk keperluan administrasi.",
  },
];

/*
 * Landing — perbaikan posisi (2026-12-09).
 * Masalah sebelumnya: hero 2 kolom dengan kolom kanan kosong ~65%,
 * judul yatim ("belajar" sendirian di baris 2), jarak vertikal tidak
 * rata (200px lalu 35px), tombol emas 415x75px seperti balok, dan
 * section peran 2 kolom dengan kolom kiri kosong ~300px di bawah judul.
 * Perbaikan: hero SATU kolom di tengah (dipilih karena silinder tidak
 * bisa dibuat terlihat tanpa kotak — panelnya hanya teks), semua
 * section memakai wadah yang SAMA (max-w-6xl, px-6) supaya tepi kiri
 * sejajar persis, peran kembali jadi 3 kartu sebaris, footer diberi
 * bobot. Hero tetap transparan, tanpa kotak di tengah; transisi
 * Cylinder Carousel ke login tetap jalan (klik tombol emas / drag /
 * swipe).
 */
export default function LandingPage() {
  return (
    <main className="page-reveal flex min-h-[100dvh] flex-col bg-burgundy-700 text-white">
      {/* Header landing: hanya brand di kiri. Tombol "Masuk" di kanan
          dihapus (2026-12-09) — satu-satunya tombol Masuk di landing
          adalah CTA emas "Masuk ke Portal Pembelajaran" di hero. */}
      <header className="mx-auto w-full max-w-6xl px-6 py-6">
        <span className="font-display text-lg font-bold text-white">
          SMK Citra Negara
        </span>
      </header>

      {/* Hero — satu kolom di tengah, ritme vertikal rata (gap 20px
          antar elemen, py seimbang atas-bawah). CylinderGate adalah
          isi hero itu sendiri: teks putih di atas burgundy, tanpa kotak. */}
      <section className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-6 py-14 sm:py-20">
        <CylinderGate />
      </section>

      {/* Peran — layout tetap 3 kartu sebaris, tapi dibuat lebih hidup:
          kartu Guru jadi sorotan (latar burgundy, ikon lebih besar,
          isinya lebih tinggi) karena guru adalah pengguna yang paling
          sering bekerja di portal ini; kartu Pengelola turun sedikit
          di desktop supaya barisnya tidak rata seperti penggaris;
          kartu Siswa tetap putih polos. Bukan tiga ubin yang sama persis. */}
      <section id="peran" className="bg-white px-6 py-14 text-burgundy-900 sm:py-16">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="mx-auto max-w-2xl text-center font-display text-xl font-bold leading-snug text-burgundy-700 sm:text-2xl">
            Dibuat untuk semua peran di sekolah
          </h2>
          <div className="mt-10 grid items-start gap-6 sm:grid-cols-3">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              const spotlight = f.title === "Untuk Guru";
              const offset = f.title === "Untuk Pengelola" ? "sm:translate-y-6" : "";
              return (
                <div
                  key={f.title}
                  className={`stack-item rounded-lg p-6 ${offset} ${
                    spotlight
                      ? "bg-burgundy-700 text-white shadow-md sm:py-8"
                      : "border border-burgundy-700/10 bg-white"
                  }`}
                  style={{ "--stack-i": i } as React.CSSProperties}
                >
                  {spotlight && (
                    <span className="gold-rule mb-4 block" aria-hidden="true" />
                  )}
                  <Icon
                    size={spotlight ? 36 : f.title === "Untuk Pengelola" ? 24 : 28}
                    aria-hidden="true"
                    className={spotlight ? "text-gold-400" : "text-burgundy-700"}
                  />
                  <h3
                    className={`mt-4 font-display text-base font-bold ${
                      spotlight ? "text-white" : "text-burgundy-700"
                    }`}
                  >
                    {f.title}
                  </h3>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      spotlight ? "text-white/85" : "text-burgundy-900/70"
                    }`}
                  >
                    {f.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="bg-burgundy-800 px-6 py-10 text-center">
        <p className="text-sm font-semibold text-white">
          SMK Citra Negara
        </p>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-white/60">
          Materi, tugas, asesmen, dan nilai dalam satu portal.
        </p>
        <p className="mt-4 text-xs text-white/60">
          &copy; {new Date().getFullYear()} SMK Citra Negara
        </p>
      </footer>
    </main>
  );
}
