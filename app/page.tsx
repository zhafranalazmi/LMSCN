import Link from "next/link";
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
    <main className="page-reveal flex min-h-[100dvh] flex-col bg-burgundy-700 text-white">
      <header className="flex items-center justify-between px-5 py-5 sm:px-8 sm:py-6">
        <span className="font-display text-lg font-bold text-white">
          SMK Citra Negara
        </span>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center rounded-full border border-white/60 bg-transparent px-5 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          Masuk
        </Link>
      </header>

      {/* Hero — Cylinder Carousel (efek No. 9) sebagai transisi ke login.
          Mobile: 1 kolom, silinder di tengah, bisa di-swipe ke kiri.
          Desktop: silinder di tengah dengan panel lebih lebar. */}
      <section className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6">
        <CylinderGate />
        <p className="mt-8 max-w-xl text-center text-sm text-white/80">
          Materi, tugas, asesmen, dan rekap nilai untuk siswa, guru, serta
          pengelola sekolah dalam satu portal.
        </p>
      </section>

      {/* Fitur per peran — kartu menumpuk vertikal di hape (stack momentum). */}
      <section className="bg-white px-5 pb-14 pt-10 text-burgundy-900 sm:px-8">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center font-display text-xl font-bold text-burgundy-700 sm:text-2xl">
            Dibuat untuk semua peran di sekolah
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <article
                  key={f.title}
                  style={{ "--stack-i": i } as React.CSSProperties}
                  className="stack-item rounded-2xl border border-burgundy-700/15 bg-white p-6 shadow-sm"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-burgundy-700/10 text-burgundy-700">
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-bold text-burgundy-700">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-burgundy-900/70">
                    {f.text}
                  </p>
                </article>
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
