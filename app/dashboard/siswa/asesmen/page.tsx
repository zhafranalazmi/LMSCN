"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";

interface AsesmenItem {
  _id: string;
  judul: string;
  deskripsi: string;
  mapel: string;
  durasiMenit: number;
  jumlahSoal: number;
  sudahDikerjakan: boolean;
  nilaiTotal: number | null;
  status: "menunggu_penilaian" | "selesai" | null;
}

export default function AsesmenSiswaPage() {
  const [asesmenList, setAsesmenList] = useState<AsesmenItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/siswa/asesmen")
      .then((res) => res.json())
      .then((data) => setAsesmenList(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-full space-y-8">
      <section className="page-head">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-burgundy-900 sm:text-3xl">
            Asesmen
          </h1>
          <p className="text-xs text-burgundy-900/60 sm:text-sm">
            Kuis dan ujian daring untuk kelas Anda.
          </p>
          <div className="gold-rule mt-4" aria-hidden="true" />
        </div>
      </section>

      <section className="record-list">
        <div className="p-5 sm:p-6">
          {loading && (
            <div className="py-10 text-center">
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-mulberry-700/20 border-t-mulberry-700" />
              <p className="text-sm text-ink/50">Memuat asesmen...</p>
            </div>
          )}

          {!loading && asesmenList.length === 0 && (
            <div className="rounded-lg border border-dashed border-mulberry-700/20 bg-cream-100 px-4 py-8 text-center">
              <p className="text-sm font-medium text-ink/50">Belum ada asesmen.</p>
            </div>
          )}

          <div className="space-y-3 sm:ml-6">
            {asesmenList.map((a, index) => (
              <div
                key={a._id}
                className={`flex flex-col gap-3 rounded-lg border bg-cream-100 sm:flex-row sm:items-center sm:justify-between ${
                  index === 0
                    ? "border-mulberry-700/25 p-5 sm:p-6"
                    : "border-mulberry-700/10 p-4"
                }`}
              >
                <div>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h3 className={index === 0 ? "text-lg font-bold text-ink" : "font-bold text-ink"}>{a.judul}</h3>
                    {index === 0 && <span className="gold-rule" aria-hidden="true" />}
                    <span className="rounded-full bg-mulberry-700/10 px-2.5 py-0.5 text-xs font-bold text-mulberry-700">
                      {a.mapel}
                    </span>
                    {a.sudahDikerjakan && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          a.status === "selesai"
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {a.status === "selesai" ? `Nilai: ${a.nilaiTotal}` : "Menunggu Penilaian"}
                      </span>
                    )}
                  </div>
                  {a.deskripsi && (
                    <p className="mb-1 text-sm text-ink/60">{a.deskripsi}</p>
                  )}
                  <p className="text-xs text-ink/50">
                    {a.jumlahSoal} soal · {a.durasiMenit} menit
                  </p>
                </div>

                {a.sudahDikerjakan ? (
                  <span className="inline-flex min-h-12 items-center rounded-lg border border-mulberry-700/10 px-3 py-2 text-xs font-bold text-ink/40">
                    Sudah Dikerjakan
                  </span>
                ) : (
                  <Link
                    href={`/dashboard/siswa/asesmen/${a._id}`}
                    className="inline-flex min-h-12 items-center rounded-lg bg-gold-500 px-4 py-2 text-xs font-bold text-[#3B0A1A] transition-colors hover:bg-gold-400"
                  >
                    Kerjakan
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}