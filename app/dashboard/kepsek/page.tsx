import GreetingLine from "@/components/shared/GreetingLine";
import Link from "next/link";
import { ChevronRight, Download, FileSpreadsheet } from "lucide-react";

export default function KepsekDashboard() {
  const menu = [
    {
      title: "Rekap Nilai",
      desc: "Tinjau distribusi nilai akademik per rombel kelas atau keseluruhan",
      icon: FileSpreadsheet,
      href: "/dashboard/kepsek/nilai",
      tag: "Analisis Nilai",
    },
    {
      title: "Unduh Data",
      desc: "Unduh data rekapitulasi siswa dan guru ke format lembar kerja",
      icon: Download,
      href: "/dashboard/kepsek/unduh-data",
      tag: "Ekspor Data",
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
                PORTAL KEPALA SEKOLAH
              </span>
              <GreetingLine />
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-burgundy-900 sm:text-3xl">
              Laporan Eksekutif Mutu Sekolah
            </h1>
            <p className="text-xs text-burgundy-900/60 sm:text-sm">
              Monitoring capaian ketuntasan kurikulum, evaluasi pengajaran, dan ekspor data akreditasi.
            </p>
          </div>
        </div>
      </section>

      {/* Main Feature Cards — menumpuk vertikal di hape (stack momentum) */}
      <section className="grid gap-4 sm:grid-cols-2">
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
                  <span>Buka Menu</span>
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
