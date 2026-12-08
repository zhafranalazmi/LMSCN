import GreetingLine from "@/components/shared/GreetingLine";
import Link from "next/link";
import { BookOpen, ChevronRight, ClipboardCheck, ClipboardList, FileSpreadsheet, School } from "lucide-react";

export default function GuruDashboard() {
  const menu = [
    {
      title: "Kelas Saya",
      desc: "Lihat daftar siswa per rombel yang diampu",
      icon: School,
      href: "/dashboard/guru/kelas",
      tag: "Daftar Rombel",
    },
    {
      title: "Tugas",
      desc: "Buat tugas baru dan periksa pengumpulan siswa",
      icon: ClipboardList,
      href: "/dashboard/guru/tugas",
      tag: "Periksa Tugas",
    },
    {
      title: "Materi",
      desc: "Unggah dokumen PDF, presentasi, dan materi ajar",
      icon: BookOpen,
      href: "/dashboard/guru/materi",
      tag: "Bank Modul",
    },
    {
      title: "Asesmen",
      desc: "Buat kuis CBT daring dan evaluasi hasilnya",
      icon: ClipboardCheck,
      href: "/dashboard/guru/asesmen",
      tag: "CBT Online",
    },
    {
      title: "Rekap Nilai",
      desc: "Tinjau akumulasi nilai dan unduh laporan Excel",
      icon: FileSpreadsheet,
      href: "/dashboard/guru/nilai",
      tag: "Ekspor Nilai",
    },
  ];

  return (
    <main className="min-h-full space-y-6">
      
      {/* Header Banner */}
      <section className="rounded-2xl border border-burgundy-700/15 bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-burgundy-700/20 bg-burgundy-700/5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-burgundy-700">
                PORTAL GURU
              </span>
              <GreetingLine />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-burgundy-900 sm:text-3xl">
              Ringkasan Guru Pengampu
            </h1>
            <p className="text-xs text-burgundy-900/60 sm:text-sm">
              Kelola rombongan belajar, distribusi materi, pemeriksaan tugas, dan rekapitulasi penilaian.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Link
              href="/dashboard/guru/tugas"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gold-500 px-5 py-3 text-sm font-bold text-[#3B0A1A] shadow-xs transition hover:bg-gold-400"
            >
              <span>Koreksi Tugas</span>
              <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Main Feature Cards Grid — menumpuk vertikal di hape (stack momentum) */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {menu.map((item, i) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              href={item.href}
              style={{ "--stack-i": i } as React.CSSProperties}
              className="stack-item group block h-full"
            >
              <div className="flex h-full flex-col justify-between rounded-2xl border border-burgundy-700/15 bg-white p-5 shadow-xs transition hover:border-burgundy-700/40 hover:shadow-sm">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-burgundy-700/10 text-burgundy-700 transition group-hover:bg-burgundy-700 group-hover:text-white">
                      <Icon size={20} />
                    </span>
                    <span className="font-mono text-[10px] font-bold text-burgundy-700 bg-burgundy-700/5 px-2 py-0.5 rounded-full border border-burgundy-700/20">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-burgundy-900 mb-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-burgundy-900/60 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-burgundy-700/10 flex items-center justify-between text-xs font-semibold text-burgundy-700 group-hover:text-burgundy-800">
                  <span>Kelola Menu</span>
                  <ChevronRight size={14} className="transition transform group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          );
        })}
      </section>

    </main>
  );
}
