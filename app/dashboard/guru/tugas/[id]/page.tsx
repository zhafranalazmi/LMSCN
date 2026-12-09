"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface Pengumpulan {
  _id: string;
  siswa: { name: string; email: string };
  tipeLampiran: "link" | "pdf";
  lampiranUrl: string;
  nilai: number | null;
  status: "belum_dinilai" | "sudah_dinilai";
}

export default function PengumpulanTugasPage() {
  const params = useParams();
  const tugasId = params.id as string;

  const [judulTugas, setJudulTugas] = useState("");
  const [pengumpulanList, setPengumpulanList] = useState<Pengumpulan[]>([]);
  const [loading, setLoading] = useState(true);
  const [nilaiForm, setNilaiForm] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    const res = await fetch(`/api/guru/tugas/${tugasId}/pengumpulan`);
    const data = await res.json();
    setJudulTugas(data.tugas?.judul ?? "");
    setPengumpulanList(Array.isArray(data.pengumpulanList) ? data.pengumpulanList : []);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tugasId]);

  async function handleSimpanNilai(pengumpulanId: string) {
    setSaving(pengumpulanId);
    await fetch(`/api/guru/tugas/${tugasId}/pengumpulan/${pengumpulanId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nilai: nilaiForm[pengumpulanId] ?? 0 }),
    });
    setSaving(null);
    loadData();
  }

  return (
    <main className="min-h-full space-y-8">
      <section className="page-head">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-bold tracking-tight text-burgundy-900 sm:text-4xl">
            {loading ? "Memuat..." : judulTugas}
          </h1>
          <p className="text-xs text-burgundy-900/60 sm:text-sm">
            Lihat tugas yang dikumpulkan siswa dan beri nilai.
          </p>
        </div>
      </section>

      <section className="record-list sm:ml-6">
        <div className="flex flex-col gap-3 border-b border-mulberry-700/10 bg-cream-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="meta">Pengumpulan</p>
            <h2 className="mt-1 text-lg font-bold text-ink">Siswa yang Mengumpulkan</h2>
          </div>
          <span className="w-fit rounded-full bg-mulberry-700 px-3 py-1.5 text-xs font-bold text-white">
            {pengumpulanList.length} Siswa
          </span>
        </div>

        <div className="p-5 sm:p-6">
          {loading && (
            <div className="py-10 text-center">
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-mulberry-700/20 border-t-mulberry-700" />
              <p className="text-sm text-ink/50">Memuat data...</p>
            </div>
          )}

          {!loading && pengumpulanList.length === 0 && (
            <div className="rounded-lg border border-dashed border-mulberry-700/20 bg-cream-100 px-4 py-8 text-center">
              <p className="text-sm font-medium text-ink/50">
                Belum ada siswa yang mengumpulkan tugas ini.
              </p>
            </div>
          )}

          <div className="space-y-4">
            {pengumpulanList.map((p, idx) => {
              const sorotan = idx === 0;
              return (
                <div
                  key={p._id}
                  className={`flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between ${
                    sorotan
                      ? "spot border-transparent p-5"
                      : "border-mulberry-700/10 bg-cream-100"
                  }`}
                >
                  <div>
                    <p className={sorotan ? "font-bold text-white sm:text-lg" : "font-bold text-ink"}>{p.siswa?.name}</p>
                    <p className={sorotan ? "text-xs text-white/60" : "text-xs text-ink/50"}>{p.siswa?.email}</p>
                    {sorotan && <div className="gold-rule mt-2" aria-hidden="true" />}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={p.lampiranUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={sorotan
                        ? "flex min-h-12 items-center rounded-lg border border-white/40 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/10"
                        : "flex min-h-12 items-center rounded-lg border border-mulberry-700/15 px-3 py-2 text-xs font-bold text-mulberry-700 transition-colors hover:border-mulberry-700/35 hover:bg-mulberry-700/5"}
                    >
                      {p.tipeLampiran === "pdf" ? "Lihat PDF" : "Buka Link"}
                    </a>

                    {p.status === "sudah_dinilai" ? (
                      <span className={sorotan ? "rounded-full bg-white px-3 py-1.5 text-xs font-bold text-green-700" : "rounded-full bg-green-100 px-3 py-1.5 text-xs font-bold text-green-700"}>
                        Nilai: {p.nilai}
                      </span>
                    ) : (
                      <>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          placeholder="Nilai"
                          value={nilaiForm[p._id] ?? ""}
                          onChange={(e) =>
                            setNilaiForm((prev) => ({ ...prev, [p._id]: Number(e.target.value) }))
                          }
                          className="w-20 rounded-lg border border-mulberry-700/15 px-2 py-2 text-sm outline-none focus:border-mulberry-700"
                        />
                        <button
                          onClick={() => handleSimpanNilai(p._id)}
                          disabled={saving === p._id}
                          className="min-h-12 rounded-lg bg-gold-500 px-3 py-2 text-xs font-bold text-[#3B0A1A] transition-colors hover:bg-gold-400 disabled:opacity-60"
                        >
                          {saving === p._id ? "..." : "Simpan"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
