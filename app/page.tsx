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

export default function LandingPage() {
  return (
    <main className="page-reveal flex min-h-[100dvh] flex-col overflow-x-clip bg-burgundy-700 text-white">
      {/* Header landing: hanya brand di kiri. Tombol "Masuk" di kanan
          dihapus (2026-12-09) — satu-satunya tombol Masuk di landing
          adalah CTA emas "Masuk ke Portal Pembelajaran" di hero. */}
      <header className="mx-auto flex w-full max-w-6xl items-center gap-3 px-5 py-5 sm:px-8 sm:py-6">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 font-display text-sm font-extrabold text-white ring-1 ring-white/20"
        >
          CN
        </span>
        <span className="leading-tight">
          <span className="block font-display text-lg font-extrabold text-white">
            SMK Citra Negara
          </span>
          <span className="block text-xs font-medium text-white/75">
            Portal Pembelajaran
          </span>
        </span>
      </header>

      {/* Hero — Cylinder Carousel (efek No. 9) sebagai transisi ke login.
          Mobile: 1 kolom, silinder di tengah, bisa di-swipe ke kiri.
          Desktop: silinder di tengah dengan panel lebih lebar. */}
      <section className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6">
        <CylinderGate />
      </section>

      {/* Fitur per peran — kartu menumpuk vertikal di hape (stack momentum). */}
      <section aria-labelledby="fitur-peran" className="bg-white px-5 pb-16 pt-12 text-burgundy-900 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <h2
            id="fitur-peran"
            className="text-balance text-center font-display text-2xl font-extrabold tracking-tight text-burgundy-700 sm:text-3xl"
          >
            Dibuat untuk semua peran di sekolah
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-pretty text-center text-sm leading-relaxed text-burgundy-900/75 sm:text-base">
            Satu akun untuk mengakses layanan belajar sesuai peran, dari materi
            dan tugas sampai asesmen serta rekap nilai.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <article
                  key={f.title}
                  style={{ "--stack-i": i } as React.CSSProperties}
                  className="stack-item group rounded-2xl border border-burgundy-700/15 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-gold-500/60 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-burgundy-700/10 text-burgundy-700">
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-bold text-burgundy-700">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-pretty text-sm leading-relaxed text-burgundy-900/75">
                    {f.text}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="bg-burgundy-800 px-5 py-6 text-center text-xs font-medium text-white/80">
        &copy; {new Date().getFullYear()} SMK Citra Negara
      </footer>
    </main>
  );
}
