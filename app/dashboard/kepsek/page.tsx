import GreetingLine from "@/components/shared/GreetingLine";
import Link from "next/link";
import { Download, FileSpreadsheet } from "lucide-react";

export default function KepsekDashboard() {
  return (
    <main className="min-h-full space-y-8">
      {/* Kepala halaman polos dengan hairline di bawahnya. */}
      <section className="page-head">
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

      {/* Dua menu dibuat tidak sejajar: Rekap Nilai jadi sorotan band
          burgundy (menu utama kepsek), Unduh Data menyusul sebagai
          baris yang menjorok ke dalam supaya ritmenya tidak rata
          seperti tabel. */}
      <section aria-label="Menu kepala sekolah">
        <Link href="/dashboard/kepsek/nilai" className="spot stack-item block p-6 sm:p-7">
          <span className="gold-rule mb-4 block" aria-hidden="true" />
          <span className="flex items-start gap-4">
            <FileSpreadsheet size={32} aria-hidden="true" className="mt-0.5 shrink-0 text-gold-400" />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-xl font-bold text-white">
                Rekap Nilai
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-white/85">
                Tinjau distribusi nilai akademik per rombel kelas atau keseluruhan
              </span>
            </span>
            <span className="meta hidden shrink-0 sm:block">Analisis nilai</span>
          </span>
        </Link>
        <div className="record-list mt-6 sm:ml-12">
          <Link href="/dashboard/kepsek/unduh-data" className="stack-item record-row group">
            <Download
              size={20}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-burgundy-700 transition-colors group-hover:text-burgundy-800"
            />
            <span className="min-w-0 flex-1">
              <span className="block font-bold text-base text-burgundy-900">
                Unduh Data
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-burgundy-900/60">
                Unduh data rekapitulasi siswa dan guru ke format lembar kerja
              </span>
            </span>
            <span className="meta shrink-0">Ekspor data</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
