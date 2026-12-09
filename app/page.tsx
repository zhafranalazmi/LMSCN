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
 * Hallmark (Coral, adapted) · landing, full redesign.
 * Hero: Stage, rata kiri — headline 5 kata, satu kalimat 9 kata, satu
 * aksi emas. Tanpa eyebrow, tanpa kalimat ganda (dulu kalimat yang sama
 * muncul dua kali: di dalam silinder dan di bawahnya).
 * Peran: bukan tiga ubin sama besar dengan ikon di atas judul (gate 3),
 * melainkan daftar beraturan Coral "Records as an index": ikon sebaris,
 * judul, teks, dipisah hairline. Tanpa kartu di dalam kartu.
 */
export default function LandingPage() {
  return (
    <main className="page-reveal flex min-h-[100dvh] flex-col bg-burgundy-700 text-white">
      {/* Header landing: hanya brand di kiri. Tombol "Masuk" di kanan
          dihapus (2026-12-09) — satu-satunya tombol Masuk di landing
          adalah CTA emas "Masuk ke Portal Pembelajaran" di hero. */}
      <header className="mx-auto w-full max-w-[1360px] px-5 py-5 sm:px-8 sm:py-6">
        <span className="font-display text-lg font-bold text-white">
          SMK Citra Negara
        </span>
      </header>

      {/* Hero — Cylinder Carousel (efek No. 9) sebagai transisi ke login.
          Rata kiri di semua ukuran; silinder transparan, tanpa kotak. */}
      <section className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col items-start justify-center px-5 py-10 sm:px-8">
        <CylinderGate />
      </section>

      {/* Peran — daftar beraturan, bukan tiga ubin. */}
      <section className="bg-white px-5 pb-14 pt-10 text-burgundy-900 sm:px-8">
        <div className="mx-auto grid w-full max-w-[1360px] gap-8 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <h2 className="font-display text-xl font-bold leading-snug text-burgundy-700 sm:text-2xl">
            Dibuat untuk semua peran di sekolah
          </h2>
          <div className="hm-ledger">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="hm-ledger-row">
                  <Icon
                    size={20}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-burgundy-700"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-burgundy-700">
                      {f.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-burgundy-900/70">
                      {f.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="bg-burgundy-800 py-6 text-center text-xs text-white/60">
        &copy; {new Date().getFullYear()} SMK Citra Negara
      </footer>
    </main>
  );
}
