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

  return (
    <main className="min-h-full space-y-6">
      {/* Kepala halaman polos — bukan kartu. Tanpa eyebrow (gate 54). */}
      <section className="hm-head">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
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

      {/* Menu sebagai daftar beraturan (Coral "Records as an index"):
          ikon sebaris, judul, teks, dipisah hairline — bukan tiga ubin
          sama besar dengan ikon di atas judul (gate 3). */}
      <section className="hm-ledger" aria-label="Menu guru">
        {menu.map((item, i) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              href={item.href}
              style={{ "--stack-i": i } as React.CSSProperties}
              className="stack-item hm-ledger-row group"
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
              <span className="hm-label shrink-0">{item.tag}</span>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
