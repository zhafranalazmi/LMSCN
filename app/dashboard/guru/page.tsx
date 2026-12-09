import GreetingLine from "@/components/shared/GreetingLine";
import Link from "next/link";
import { BookOpen, ClipboardCheck, ClipboardList, FileSpreadsheet, School } from "lucide-react";

export default function GuruDashboard() {
  const menu = [
    {
      title: "Kelas Saya",
      desc: "Lihat daftar siswa per rombel yang diampu",
      icon: School,
      href: "/dashboard/guru/kelas",
      tag: "Daftar rombel",
    },
    {
      title: "Tugas",
      desc: "Buat tugas baru dan periksa pengumpulan siswa",
      icon: ClipboardList,
      href: "/dashboard/guru/tugas",
      tag: "Periksa tugas",
    },
    {
      title: "Materi",
      desc: "Unggah dokumen PDF, presentasi, dan materi ajar",
      icon: BookOpen,
      href: "/dashboard/guru/materi",
      tag: "Bank modul",
    },
    {
      title: "Asesmen",
      desc: "Buat kuis CBT daring dan evaluasi hasilnya",
      icon: ClipboardCheck,
      href: "/dashboard/guru/asesmen",
      tag: "CBT online",
    },
    {
      title: "Rekap Nilai",
      desc: "Tinjau akumulasi nilai dan unduh laporan Excel",
      icon: FileSpreadsheet,
      href: "/dashboard/guru/nilai",
      tag: "Ekspor nilai",
    },
  ];

  const spotlight = menu[0];
  const SpotlightIcon = spotlight.icon;
  const rest = menu.slice(1);

  return (
    <main className="min-h-full space-y-8">
      {/* Kepala halaman polos dengan hairline di bawahnya. */}
      <section className="page-head">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <GreetingLine />
            <h1 className="font-display text-2xl font-bold tracking-tight text-burgundy-900 sm:text-3xl">
              Ringkasan Guru Pengampu
            </h1>
            <p className="text-xs text-burgundy-900/60 sm:text-sm">
              Kelola rombongan belajar, distribusi materi, pemeriksaan tugas, dan rekapitulasi penilaian.
            </p>
          </div>
          <Link
            href="/dashboard/guru/tugas"
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-lg bg-gold-500 px-5 py-3 text-sm font-bold text-[#3B0A1A] shadow-xs transition-colors hover:bg-gold-400"
          >
            Koreksi Tugas
          </Link>
        </div>
      </section>

      {/* Sorotan: satu band burgundy untuk menu yang paling sering
          dibuka guru (Kelas Saya). Alasan: tiap layar butuh satu titik
          fokus, dan band ini yang memegangnya. */}
      <section aria-label="Menu utama guru">
        <Link href={spotlight.href} className="spot stack-item block p-6 sm:p-7">
          <span className="gold-rule mb-4 block" aria-hidden="true" />
          <span className="flex items-start gap-4">
            <SpotlightIcon size={32} aria-hidden="true" className="mt-0.5 shrink-0 text-gold-400" />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-xl font-bold text-white">
                {spotlight.title}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-white/85">
                {spotlight.desc}
              </span>
            </span>
            <span className="meta hidden shrink-0 sm:block">{spotlight.tag}</span>
          </span>
        </Link>
      </section>

      {/* Menu lain sebagai daftar catatan, bukan ubin yang sama besar. */}
      <section className="record-list" aria-label="Menu guru lainnya">
        {rest.map((item, i) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              href={item.href}
              style={{ "--stack-i": i } as React.CSSProperties}
              className="stack-item record-row group"
            >
              <Icon
                size={20}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-burgundy-700 transition-colors group-hover:text-burgundy-800"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-base text-burgundy-900">
                  {item.title}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-burgundy-900/60">
                  {item.desc}
                </span>
              </span>
              <span className="meta shrink-0">{item.tag}</span>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
