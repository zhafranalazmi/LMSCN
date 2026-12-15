import {
  BookOpen,
  Briefcase,
  Code2,
  GraduationCap,
  Hotel,
  Network,
  Palette,
  ShoppingBag,
  Users,
} from "lucide-react";
import CylinderGate from "@/components/shared/CylinderGate";
import ThemeToggle from "@/components/shared/ThemeToggle";

const JURUSAN = [
  { icon: Code2, nama: "PPLG", ket: "Pengembangan Perangkat Lunak dan Gim" },
  { icon: Briefcase, nama: "MPLB", ket: "Manajemen Perkantoran dan Layanan Bisnis" },
  { icon: ShoppingBag, nama: "PM", ket: "Pemasaran" },
  { icon: Network, nama: "TJKT", ket: "Teknik Jaringan Komputer dan Telekomunikasi" },
  { icon: Palette, nama: "DKV", ket: "Desain Komunikasi Visual" },
  { icon: Hotel, nama: "Perhotelan", ket: "Perhotelan" },
];

const STATS = [
  { nilai: "6", label: "Jurusan" },
  { nilai: "3", label: "Tingkat kelas" },
  { nilai: "6", label: "Peran pengguna" },
  { nilai: "1", label: "Portal belajar" },
];

const FEATURES = [
  {
    icon: GraduationCap,
    title: "Untuk Siswa",
    chip: "bg-gold-500/15 text-gold-600",
    text: "Akses materi, kerjakan tugas dan asesmen, lalu pantau nilai dan progres belajar dalam satu tempat.",
  },
  {
    icon: BookOpen,
    title: "Untuk Guru",
    chip: "bg-burgundy-700/10 text-burgundy-700",
    text: "Kelola materi, tugas, dan asesmen kelas, serta rekap nilai siswa tanpa berkas yang berserakan.",
  },
  {
    icon: Users,
    title: "Untuk Pengelola",
    chip: "bg-burgundy-900/10 text-burgundy-900",
    text: "Kelola akun, kelas, dan mata pelajaran, serta unduh rekap data sekolah untuk keperluan administrasi.",
  },
];

export default function LandingPage() {
  return (
    <main className="page-reveal flex min-h-[100dvh] flex-col overflow-x-clip bg-burgundy-700 text-white transition-colors dark:bg-[#160A0E]">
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
        <ThemeToggle className="ml-auto" />
      </header>

      {/* Hero — tombol Masuk membesar memenuhi layar dan berubah warna
          ke burgundy gelap halaman login saat diklik (CylinderGate). */}
      <section className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
        {/* Dekorasi latar hero: gradasi, titik-titik, dan cincin emas */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="orb-drift absolute -left-32 -top-32 h-80 w-80 rounded-full bg-gold-500/25 blur-3xl" />
          <div className="orb-drift-lambat absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-rose-400/20 blur-3xl" />
          <div className="absolute left-1/2 top-10 h-64 w-64 -translate-x-1/2 rounded-full border border-white/10" />
          <div className="absolute left-1/2 top-10 h-96 w-96 -translate-x-1/2 rounded-full border border-gold-500/15" />
          <div
            className="absolute inset-0 opacity-[0.13]"
            style={{
              backgroundImage:
                "radial-gradient(circle, #ffffff 1px, transparent 1px)",
              backgroundSize: "26px 26px",
            }}
          />
        </div>

        {/* Chip jurusan melayang di sisi hero (layar lebar) */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
          <span style={{ "--chip-rotate": "-6deg", "--chip-i": 0 } as React.CSSProperties} className="chip-float absolute left-[8%] top-[22%] rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wide text-white/90 backdrop-blur">
            PPLG
          </span>
          <span style={{ "--chip-rotate": "3deg", "--chip-i": 1 } as React.CSSProperties} className="chip-float absolute bottom-[26%] left-[12%] rounded-full border border-gold-500/40 bg-gold-500/15 px-4 py-1.5 text-xs font-bold tracking-wide text-gold-300 backdrop-blur">
            DKV
          </span>
          <span style={{ "--chip-rotate": "6deg", "--chip-i": 2 } as React.CSSProperties} className="chip-float absolute right-[8%] top-[26%] rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wide text-white/90 backdrop-blur">
            TJKT
          </span>
          <span style={{ "--chip-rotate": "-3deg", "--chip-i": 3 } as React.CSSProperties} className="chip-float absolute bottom-[22%] right-[12%] rounded-full border border-gold-500/40 bg-gold-500/15 px-4 py-1.5 text-xs font-bold tracking-wide text-gold-300 backdrop-blur">
            Perhotelan
          </span>
        </div>

        <div className="relative">
          <CylinderGate />
        </div>

        {/* Statistik singkat */}
        <dl className="relative mt-2 grid w-full max-w-2xl grid-cols-4 divide-x divide-white/15 rounded-2xl border border-white/15 bg-white/10 px-2 py-4 backdrop-blur">
          {STATS.map((stat) => (
            <div key={stat.label} className="px-2 text-center">
              <dd className="font-display text-2xl font-extrabold text-gold-300 sm:text-3xl">
                {stat.nilai}
              </dd>
              <dt className="mt-0.5 text-[11px] font-medium leading-tight text-white/75 sm:text-xs">
                {stat.label}
              </dt>
            </div>
          ))}
        </dl>
      </section>

      {/* Jurusan */}
      <section aria-labelledby="jurusan" className="bg-burgundy-50 px-5 pb-4 pt-12 text-burgundy-900 transition-colors dark:bg-[#1E0E14] dark:text-white sm:px-8">
        <div className="mx-auto max-w-5xl">
          <h2
            id="jurusan"
            className="text-balance text-center font-display text-2xl font-extrabold tracking-tight text-burgundy-700 sm:text-3xl"
          >
            Enam jurusan, satu portal
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-pretty text-center text-sm leading-relaxed text-burgundy-900/75 dark:text-white/70 sm:text-base">
            Materi dan asesmen produktif tiap jurusan terkelola rapi sesuai
            kelas dan mata pelajarannya.
          </p>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {JURUSAN.map((j) => {
              const Icon = j.icon;
              return (
                <li
                  key={j.nama}
                  className="group flex items-center gap-3 rounded-2xl border border-burgundy-700/10 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-gold-500/60 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none dark:border-white/10 dark:bg-white/5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-burgundy-700 to-burgundy-900 text-gold-300">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-sm font-extrabold text-burgundy-700 dark:text-white">
                      {j.nama}
                    </span>
                    <span className="block truncate text-xs text-burgundy-900/65 dark:text-white/60">
                      {j.ket}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Fitur per peran — kartu menumpuk vertikal di hape (stack momentum). */}
      <section aria-labelledby="fitur-peran" className="bg-white px-5 pb-16 pt-12 text-burgundy-900 transition-colors dark:bg-[#160A0E] dark:text-white sm:px-8">
        <div className="mx-auto max-w-5xl">
          <h2
            id="fitur-peran"
            className="text-balance text-center font-display text-2xl font-extrabold tracking-tight text-burgundy-700 sm:text-3xl"
          >
            Dibuat untuk semua peran di sekolah
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-pretty text-center text-sm leading-relaxed text-burgundy-900/75 dark:text-white/70 sm:text-base">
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
                  className="stack-item group rounded-2xl border border-burgundy-700/15 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-gold-500/60 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none dark:border-white/10 dark:bg-white/5"
                >
                  <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${f.chip}`}>
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-base font-bold text-burgundy-700 dark:text-white">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-pretty text-sm leading-relaxed text-burgundy-900/75 dark:text-white/70">
                    {f.text}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <div aria-hidden="true" className="bg-white transition-colors dark:bg-[#160A0E]">
        <svg viewBox="0 0 1440 70" preserveAspectRatio="none" className="block h-10 w-full sm:h-14">
          <path
            d="M0,40 C240,80 480,0 720,30 C960,60 1200,10 1440,45 L1440,70 L0,70 Z"
            className="fill-burgundy-800 dark:fill-[#0D0508]"
          />
          <path
            d="M0,40 C240,80 480,0 720,30 C960,60 1200,10 1440,45"
            fill="none"
            strokeWidth="3"
            className="stroke-gold-500/70"
          />
        </svg>
      </div>

      <footer className="bg-burgundy-800 px-5 py-6 text-center text-xs font-medium text-white/80 transition-colors dark:bg-[#0D0508]">
        &copy; {new Date().getFullYear()} SMK Citra Negara
      </footer>
    </main>
  );
}
