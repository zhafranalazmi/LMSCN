"use client";

import GreetingLine from "@/components/shared/GreetingLine";
import { useEffect, useState } from "react";
import { BookOpen, GraduationCap, School, Shield, Users } from "lucide-react";

type Stats = {
  superadmin: number;
  admin: number;
  guru: number;
  siswa: number;
  kepsek: number;
  kurikulum: number;
  total: number;
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadStats() {
      setLoading(true);
      setError(false);
      try {
        const response = await fetch("/api/admin/stats");
        if (!response.ok) {
          throw new Error("Gagal mengambil statistik");
        }
        const data: Stats = await response.json();
        if (active) {
          setStats(data);
        }
      } catch {
        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadStats();
    return () => {
      active = false;
    };
  }, [attempt]);

  const cards = [
    { label: "Super Admin", value: stats?.superadmin, icon: Shield },
    { label: "Admin", value: stats?.admin, icon: Shield },
    { label: "Guru", value: stats?.guru, icon: Users },
    { label: "Siswa", value: stats?.siswa, icon: GraduationCap },
    { label: "Kepsek", value: stats?.kepsek, icon: School },
    { label: "Kurikulum", value: stats?.kurikulum, icon: BookOpen },
  ];

  return (
    <main className="min-h-full space-y-8">
      {/* Kepala halaman polos dengan hairline di bawahnya. */}
      <section className="page-head">
        <div className="space-y-1">
          <GreetingLine />
          <h1 className="font-display text-2xl font-bold tracking-tight text-burgundy-900 sm:text-3xl">
            Pusat Data Pokok Admin
          </h1>
          <p className="text-xs text-burgundy-900/60 sm:text-sm">
            Rekapitulasi akun terdaftar di sistem LMS SMK Citra Negara.
          </p>
        </div>
      </section>

      {/* Total akun: satu angka besar sebagai sorotan layar ini,
          ditandai garis emas pendek. Angka dari API, bukan buatan. */}
      <section>
        <span className="gold-rule mb-4 block" aria-hidden="true" />
        <p className="meta">Total akun terdaftar</p>
        <p
          aria-live="polite"
          aria-busy={loading}
          className="figure mt-1 font-display text-4xl font-bold text-burgundy-900"
        >
          {loading ? "Memuat..." : error ? "Tidak tersedia" : stats?.total ?? 0}
        </p>
        <p className="mt-1 text-xs text-burgundy-900/60">Semua peran aktif</p>
      </section>

      {/* Distribusi per peran, bukan enam ubin yang sama besar. */}
      {error ? (
        <section role="alert" className="border-t border-burgundy-700/15 pt-5">
          <p className="text-xs text-rose-800">
            Statistik gagal dimuat. Periksa koneksi lalu coba lagi.
          </p>
          <button
            type="button"
            onClick={() => setAttempt((value) => value + 1)}
            className="mt-3 min-h-12 rounded-lg bg-gold-500 px-5 py-2 text-xs font-bold text-[#3B0A1A] transition-colors hover:bg-gold-400"
          >
            Coba lagi
          </button>
        </section>
      ) : !loading && stats?.total === 0 ? (
        <section role="status" className="border-t border-burgundy-700/15 pt-5">
          <p className="text-xs text-burgundy-900/60">
            Belum ada akun terdaftar. Tambahkan akun melalui menu pengelolaan
            untuk melihat ringkasan di sini.
          </p>
        </section>
      ) : (
        <section aria-busy={loading}>
          <h2 className="text-base font-bold text-burgundy-900">
            Distribusi pengguna per peran
          </h2>
          <p className="mt-0.5 text-xs text-burgundy-900/60">
            Rincian jumlah pengguna aktif untuk setiap hak akses sistem.
          </p>
          <div className="record-list mt-4">
            {cards.map((card, i) => {
              const Icon = card.icon;
              /* Angka dibuat bertingkat: Siswa paling besar (kelompok
                 terbesar), Guru selangkah di bawah, peran lain lebih
                 kecil. Alasan: daftar tidak boleh terbaca seperti
                 tabel yang semua barisnya sama. */
              const figureSize =
                card.label === "Siswa"
                  ? "text-3xl"
                  : card.label === "Guru"
                    ? "text-2xl"
                    : "text-xl";
              return (
                <div
                  key={card.label}
                  style={{ "--stack-i": i } as React.CSSProperties}
                  className="stack-item record-row"
                >
                  <Icon
                    size={card.label === "Siswa" ? 24 : 20}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-burgundy-700"
                  />
                  <span className="min-w-0 flex-1 text-sm font-semibold text-burgundy-900">
                    {card.label}
                  </span>
                  <span className={`figure font-display font-bold text-burgundy-900 ${figureSize}`}>
                    {loading ? "..." : card.value ?? 0}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
