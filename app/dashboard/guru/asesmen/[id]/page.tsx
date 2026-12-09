"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface Soal {
  _id: string;
  tipe: "pg" | "esai";
  pertanyaan: string;
  poin: number;
}

interface Asesmen {
  _id: string;
  judul: string;
  soal: Soal[];
}

interface JawabanItem {
  soalId: string;
  tipe: "pg" | "esai";
  jawabanPg: number | null;
  jawabanEsai: string;
  poinDiperoleh: number;
}

interface JawabanSiswa {
  _id: string;
  siswa: { name: string; email: string };
  jawaban: JawabanItem[];
  nilaiTotal: number;
  status: "menunggu_penilaian" | "selesai";
}

export default function HasilAsesmenPage() {
  const params = useParams();
  const asesmenId = params.id as string;

  const [asesmen, setAsesmen] = useState<Asesmen | null>(null);
  const [jawabanList, setJawabanList] = useState<JawabanSiswa[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeGrading, setActiveGrading] = useState<string | null>(null);
  const [nilaiEsaiForm, setNilaiEsaiForm] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);

  async function loadData() {
    setLoading(true);
    const [asesmenRes, jawabanRes] = await Promise.all([
      fetch(`/api/guru/asesmen/${asesmenId}`),
      fetch(`/api/guru/asesmen/${asesmenId}/jawaban`),
    ]);
    const asesmenData = await asesmenRes.json();
    const jawabanData = await jawabanRes.json();
    setAsesmen(asesmenData);
    setJawabanList(Array.isArray(jawabanData) ? jawabanData : []);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asesmenId]);

  function openGrading(j: JawabanSiswa) {
    if (activeGrading === j._id) {
      setActiveGrading(null);
      return;
    }
    setActiveGrading(j._id);
    const initial: Record<string, number> = {};
    j.jawaban.forEach((item) => {
      if (item.tipe === "esai") initial[item.soalId] = item.poinDiperoleh;
    });
    setNilaiEsaiForm(initial);
  }

  async function handleSimpanNilai(jawabanId: string) {
    setSaving(true);
    const penilaianEsai = Object.entries(nilaiEsaiForm).map(([soalId, poinDiperoleh]) => ({
      soalId,
      poinDiperoleh,
    }));

    await fetch(`/api/guru/asesmen/${asesmenId}/jawaban/${jawabanId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ penilaianEsai }),
    });

    setSaving(false);
    setActiveGrading(null);
    loadData();
  }

  function soalById(soalId: string) {
    return asesmen?.soal.find((s) => s._id === soalId);
  }

  return (
    <main className="min-h-full space-y-6">
      <section className="page-head">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-burgundy-900 sm:text-3xl">
            {loading ? "Memuat..." : asesmen?.judul}
          </h1>
          <p className="text-xs text-burgundy-900/60 sm:text-sm">
            Lihat hasil pengerjaan siswa dan nilai jawaban esai.
          </p>
        </div>
      </section>

      <section className="record-list">
        <div className="spot flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="meta">Pengerjaan</p>
            <h2 className="mt-1 text-lg font-bold text-white">Jawaban Siswa</h2>
            <div className="gold-rule mt-3" aria-hidden="true" />
          </div>
          <div className="flex items-center gap-2">
            <a
              href={`/api/guru/asesmen/${asesmenId}/export`}
              download
              className="flex min-h-12 items-center rounded-lg border border-white/40 bg-transparent px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/10"
            >
              Unduh Excel
            </a>
            <span className="w-fit rounded-full bg-white px-3 py-1.5 text-xs font-bold text-mulberry-700">
              {jawabanList.length} Siswa
            </span>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {loading && (
            <div className="py-10 text-center">
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-mulberry-700/20 border-t-mulberry-700" />
              <p className="text-sm text-ink/50">Memuat data...</p>
            </div>
          )}

          {!loading && jawabanList.length === 0 && (
            <div className="rounded-lg border border-dashed border-mulberry-700/20 bg-cream-100 px-4 py-8 text-center">
              <p className="text-sm font-medium text-ink/50">
                Belum ada siswa yang mengerjakan asesmen ini.
              </p>
            </div>
          )}

          <div className="space-y-4">
            {jawabanList.map((j, idx) => (
              <div key={j._id} className={`rounded-lg border border-mulberry-700/10 bg-cream-100 ${idx === 0 ? "p-5" : "p-4"}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-ink">{j.siswa?.name}</p>
                    <p className="text-xs text-ink/50">{j.siswa?.email}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        j.status === "selesai"
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {j.status === "selesai" ? "Sudah Dinilai" : "Menunggu Penilaian"}
                    </span>
                    <span className="rounded-full bg-mulberry-700 px-3 py-1 text-xs font-bold text-white">
                      Nilai: {j.nilaiTotal}
                    </span>
                    <button
                      onClick={() => openGrading(j)}
                      className="min-h-12 rounded-lg border border-mulberry-700/15 px-3 py-2 text-xs font-bold text-mulberry-700 transition-colors hover:border-mulberry-700/35 hover:bg-mulberry-700/5"
                    >
                      {activeGrading === j._id ? "Tutup" : "Detail & Nilai"}
                    </button>
                  </div>
                </div>

                {activeGrading === j._id && (
                  <div className="mt-4 space-y-3 border-t border-mulberry-700/10 pt-4 sm:ml-6">
                    {j.jawaban.map((item, idx) => {
                      const soal = soalById(item.soalId);
                      if (!soal) return null;
                      return (
                        <div key={idx} className="rounded-lg bg-white p-3">
                          <p className="mb-2 text-sm font-semibold text-ink">
                            {soal.pertanyaan}
                          </p>
                          {item.tipe === "pg" ? (
                            <p className="text-sm text-ink/70">
                              Jawaban: pilihan {item.jawabanPg !== null ? item.jawabanPg + 1 : "-"}, poin otomatis: {item.poinDiperoleh}/{soal.poin}
                            </p>
                          ) : (
                            <div>
                              <p className="mb-2 whitespace-pre-wrap text-sm text-ink/70">
                                {item.jawabanEsai || "(kosong)"}
                              </p>
                              <div className="flex items-center gap-2">
                                <label className="text-xs font-medium text-ink/60">
                                  Poin (maks {soal.poin}):
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  max={soal.poin}
                                  value={nilaiEsaiForm[item.soalId] ?? 0}
                                  onChange={(e) =>
                                    setNilaiEsaiForm((prev) => ({
                                      ...prev,
                                      [item.soalId]: Number(e.target.value),
                                    }))
                                  }
                                  className="w-20 rounded-lg border border-mulberry-700/15 px-2 py-1 text-sm outline-none focus:border-mulberry-700"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <button
                      onClick={() => handleSimpanNilai(j._id)}
                      disabled={saving}
                      className="btn-gold rounded-lg bg-gold-500 px-5 py-2.5 text-sm font-bold text-[#3B0A1A] transition-colors hover:bg-gold-400 disabled:opacity-60"
                    >
                      {saving ? "Menyimpan..." : "Simpan Nilai"}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
