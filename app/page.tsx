import Link from "next/link";
import { BookOpen, GraduationCap, Users } from "lucide-react";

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
    <main className="min-h-[100dvh] flex flex-col bg-mulberry-800 text-white">
      <header className="flex items-center justify-between px-5 py-5 sm:px-8 sm:py-6">
        <span className="font-display font-bold text-lg text-white">
          SMK Citra Negara
        </span>
        <Link
          href="/login"
          className="rounded-full border border-white/60 bg-transparent px-5 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          Masuk
        </Link>
      </header>

      <section className="flex-1 flex flex-col items-center justify-center px-6 py-10 text-center">
        <span className="mb-3 text-xs font-semibold uppercase tracking-widest text-gold-300">
          Portal Pembelajaran
        </span>
        <h1 className="max-w-3xl font-display text-3xl font-bold leading-tight text-white sm:text-4xl md:text-6xl">
          Satu portal untuk seluruh proses belajar di Citra Negara
        </h1>
        <p className="mt-5 max-w-xl text-white/80">
          Materi, tugas, asesmen, dan rekap nilai untuk siswa, guru, serta
          pengelola sekolah dalam satu portal.
        </p>
        <Link
          href="/login"
          className="mt-8 rounded-full bg-gold-500 px-8 py-3 font-bold text-[#3B0A1A] shadow-md transition hover:bg-gold-400"
        >
          Masuk ke Portal Pembelajaran
        </Link>
      </section>

      <section className="bg-cream-100 px-5 pb-14 pt-10 text-ink sm:px-8">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center font-display text-xl font-bold text-mulberry-800 sm:text-2xl">
            Dibuat untuk semua peran di sekolah
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <article
                  key={f.title}
                  className="rounded-2xl border border-mulberry-700/10 bg-white p-6 shadow-sm"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-mulberry-700/10 text-mulberry-700">
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-bold text-mulberry-800">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/70">
                    {f.text}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="bg-mulberry-800 py-6 text-center text-xs text-white/60">
        &copy; {new Date().getFullYear()} SMK Citra Negara
      </footer>
    </main>
  );
}
