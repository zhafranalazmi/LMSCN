import GreetingLine from "@/components/shared/GreetingLine";
import Link from "next/link";
import { Download, FileSpreadsheet } from "lucide-react";

export default function KepsekDashboard() {
  const menu = [
    {
      title: "Rekap Nilai",
      desc: "Tinjau distribusi nilai akademik per rombel kelas atau keseluruhan",
      icon: FileSpreadsheet,
      href: "/dashboard/kepsek/nilai",
      tag: "Analisis nilai",
    },
    {
      title: "Unduh Data",
      desc: "Unduh data rekapitulasi siswa dan guru ke format lembar kerja",
      icon: Download,
      href: "/dashboard/kepsek/unduh-data",
      tag: "Ekspor data",
    },
  ];

  return (
    <main className="min-h-full space-y-6">
      {/* Kepala halaman polos — bukan kartu. Tanpa eyebrow (gate 54). */}
      <section className="hm-head">
        <div className="space-y-1">
          <GreetingLine />
          <h1 className="font-display text-2xl font-bold tracking-tight text-burgundy-900 sm:text-3xl">
            Laporan Eksekutif Mutu Sekolah
          </h1>
          <p className="text-xs text-burgundy-900/60 sm:text-sm">
            Monitoring capaian ketuntasan kurikulum, evaluasi pengajaran, dan ekspor data akreditasi.
          </p>
        </div>
      </section>

      {/* Menu sebagai daftar beraturan (Coral "Records as an index"). */}
      <section className="hm-ledger" aria-label="Menu kepala sekolah">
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
