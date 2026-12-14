"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import type { PengajaranGuru } from "@/lib/pengajaranGuru";

type TipeSoal = "pg" | "esai";

interface SoalForm {
  tipe: TipeSoal;
  pertanyaan: string;
  pilihan: string[];
  jawabanBenar: number | null;
  poin: number;
}

interface Asesmen {
  _id: string;
  judul: string;
  mapel: string;
  kelas: string;
  durasiMenit: number;
  soal: { _id: string }[];
}

function soalKosong(tipe: TipeSoal): SoalForm {
  return {
    tipe,
    pertanyaan: "",
    pilihan: tipe === "pg" ? ["", ""] : [],
    jawabanBenar: null,
    poin: 10,
  };
}

export default function AsesmenPage() {
  const [asesmenList, setAsesmenList] = useState<Asesmen[]>([]);
  const [mapelSaya, setMapelSaya] = useState<string[]>([]);
  const [pengajaranSaya, setPengajaranSaya] = useState<PengajaranGuru[]>([]);
  const [loading, setLoading] = useState(true);
  const [parsingWord, setParsingWord] = useState(false);
  const [wordError, setWordError] = useState<string | null>(null);

  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [mapel, setMapel] = useState("");
  const [kelas, setKelas] = useState("");
  const [durasiMenit, setDurasiMenit] = useState(30);
  const [soalForm, setSoalForm] = useState<SoalForm[]>([soalKosong("pg")]);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  async function loadData() {
    setLoading(true);
    const [meRes, asesmenRes] = await Promise.all([
      fetch("/api/guru/me"),
      fetch("/api/guru/asesmen"),
    ]);
    const meData = await meRes.json();
    const asesmenData = await asesmenRes.json();

    setMapelSaya(Array.isArray(meData.mapel) ? meData.mapel : []);
    setPengajaranSaya(Array.isArray(meData.pengajaran) ? meData.pengajaran : []);
    setAsesmenList(Array.isArray(asesmenData) ? asesmenData : []);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (mapelSaya.length > 0 && !mapel) setMapel(mapelSaya[0]);
  }, [mapelSaya]);

  useEffect(() => {
    const kelasTersedia = pengajaranSaya.find((item) => item.mapel === mapel)?.kelas ?? [];
    if (!kelasTersedia.includes(kelas)) setKelas(kelasTersedia[0] ?? "");
  }, [mapel, pengajaranSaya]);

  const kelasTersedia = pengajaranSaya.find((item) => item.mapel === mapel)?.kelas ?? [];

  function resetForm() {
    setJudul("");
    setDeskripsi("");
    setDurasiMenit(30);
    setSoalForm([soalKosong("pg")]);
    setShowForm(false);
  }

  function tambahSoal(tipe: TipeSoal) {
    setSoalForm((prev) => [...prev, soalKosong(tipe)]);
  }

  function hapusSoal(index: number) {
    setSoalForm((prev) => prev.filter((_, i) => i !== index));
  }

  function updateSoal(index: number, patch: Partial<SoalForm>) {
    setSoalForm((prev) =>
      prev.map((s, i) => (i === index ? { ...s, ...patch } : s))
    );
  }

  function tambahPilihan(index: number) {
    setSoalForm((prev) =>
      prev.map((s, i) => (i === index ? { ...s, pilihan: [...s.pilihan, ""] } : s))
    );
  }

  function hapusPilihan(index: number, pilihanIndex: number) {
    setSoalForm((prev) =>
      prev.map((s, i) => {
        if (i !== index) return s;
        const pilihanBaru = s.pilihan.filter((_, pi) => pi !== pilihanIndex);
        const jawabanBenarBaru =
          s.jawabanBenar === pilihanIndex
            ? null
            : s.jawabanBenar !== null && s.jawabanBenar > pilihanIndex
            ? s.jawabanBenar - 1
            : s.jawabanBenar;
        return { ...s, pilihan: pilihanBaru, jawabanBenar: jawabanBenarBaru };
      })
    );
  }

  function updatePilihan(index: number, pilihanIndex: number, value: string) {
    setSoalForm((prev) =>
      prev.map((s, i) => {
        if (i !== index) return s;
        const pilihanBaru = [...s.pilihan];
        pilihanBaru[pilihanIndex] = value;
        return { ...s, pilihan: pilihanBaru };
      })
    );
  }

  async function handleUploadWord(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setWordError(null);
    setParsingWord(true);

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/guru/asesmen/parse-word", {
      method: "POST",
      body: formData,
    });

    setParsingWord(false);
    e.target.value = "";

    if (!res.ok) {
      const data = await res.json();
      setWordError(data.message ?? "Gagal membaca file Word");
      return;
    }

    const data = await res.json();
    setSoalForm((prev) => {
      const sudahAdaIsi = prev.some((s) => s.pertanyaan.trim() !== "");
      return sudahAdaIsi ? [...prev, ...data.soal] : data.soal;
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    for (const s of soalForm) {
      if (!s.pertanyaan.trim()) {
        setError("Semua soal wajib punya pertanyaan");
        return;
      }
      if (s.tipe === "pg") {
        if (s.pilihan.some((p) => !p.trim())) {
          setError("Semua pilihan jawaban wajib diisi");
          return;
        }
        if (s.jawabanBenar === null) {
          setError("Pilih jawaban benar untuk setiap soal PG");
          return;
        }
      }
    }

    setSubmitting(true);

    const res = await fetch("/api/guru/asesmen", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        judul,
        deskripsi,
        mapel,
        kelas,
        durasiMenit,
        soal: soalForm,
      }),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message ?? "Gagal membuat asesmen");
      return;
    }

    resetForm();
    loadData();
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus asesmen ini? Semua jawaban siswa yang terkait juga akan hilang.")) return;
    await fetch(`/api/guru/asesmen/${id}`, { method: "DELETE" });
    loadData();
  }

  const tidakBisaBuat = mapelSaya.length === 0 || !pengajaranSaya.some((item) => item.kelas.length > 0);

  return (
    <main className="min-h-full rounded-[28px] bg-cream-200 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <section className="mb-6 overflow-hidden rounded-[24px] bg-mulberry-800 px-6 py-7 text-white shadow-lg sm:px-8">
        <div className="max-w-3xl">
          <span className="mb-3 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wider">
            PORTAL GURU
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Asesmen
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
            Buat asesmen daring dan tinjau hasil pengerjaan siswa.
          </p>
        </div>
      </section>

      {tidakBisaBuat && !loading && (
        <div className="mb-6 rounded-2xl border border-mulberry-700/10 bg-mulberry-700/10 px-4 py-3 text-sm text-mulberry-700">
            Akun Anda belum memiliki penugasan mata pelajaran atau kelas. Hubungi administrator sekolah.
          sebelum bisa membuat asesmen.
        </div>
      )}

      {!tidakBisaBuat && !showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="mb-6 rounded-xl bg-gold-500 px-6 py-3 text-sm font-bold text-[#3B0A1A] shadow-sm transition hover:bg-gold-400 hover:shadow-md active:scale-[0.98]"
        >
          + Buat Asesmen Baru
        </button>
      )}

      {!tidakBisaBuat && showForm && (
        <section className="mb-6 rounded-[24px] border border-mulberry-700/10 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-ink">Asesmen Baru</h2>
              <p className="text-sm text-ink/55">Isi detail dan susun soal-soalnya.</p>
            </div>
            <button
              onClick={resetForm}
              className="rounded-lg px-3 py-2 text-xs font-bold text-ink/60 hover:bg-ink/5"
            >
              Batal
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                Judul Asesmen
              </label>
              <input
                required
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Misal: Ulangan Harian Bab 3"
                className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                Deskripsi (opsional)
              </label>
              <textarea
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                rows={2}
                placeholder="Instruksi tambahan untuk siswa..."
                className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                  Mapel
                </label>
                <select
                  value={mapel}
                  onChange={(e) => setMapel(e.target.value)}
                  className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                >
                  {mapelSaya.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                  Kelas
                </label>
                <select
                  value={kelas}
                  onChange={(e) => setKelas(e.target.value)}
                  className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                >
                  {kelasTersedia.map((k) => (
                    <option key={k} value={k}>{k}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                  Durasi (menit)
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  value={durasiMenit}
                  onChange={(e) => setDurasiMenit(Number(e.target.value))}
                  className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                />
              </div>
            </div>

            {/* Import dari Word */}
            <div className="rounded-2xl border border-dashed border-mulberry-700/20 bg-cream-100 p-4">
              <p className="mb-2 text-sm font-bold text-ink">Import Soal dari Word (.docx)</p>
              <p className="mb-3 text-xs text-ink/50">
                Format mengikuti ekspor bank soal CBT: setiap soal diawali <span className="font-mono">Q1&gt;:</span>,
                tiap opsi jawaban pakai <span className="font-mono">A&gt;:</span>, poin soal pakai{" "}
                <span className="font-mono">PT&gt;:</span>, dan kunci jawaban pakai{" "}
                <span className="font-mono">K&gt;: B</span> (huruf sesuai urutan opsi). Baris{" "}
                <span className="font-mono">PF&gt;:</span> diabaikan.
              </p>
              <input
                type="file"
                accept=".docx"
                onChange={handleUploadWord}
                disabled={parsingWord}
                className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-mulberry-700 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
              />
              {parsingWord && (
                <p className="mt-2 text-xs text-ink/50">Membaca file...</p>
              )}
              {wordError && <p className="mt-2 text-xs text-red-600">{wordError}</p>}
            </div>

            {/* Daftar Soal */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wide text-ink/60">
                  Soal ({soalForm.length})
                </label>
              </div>

              {soalForm.map((s, index) => (
                <div key={index} className="rounded-2xl border border-mulberry-700/10 bg-cream-100 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="rounded-full bg-mulberry-700/10 px-3 py-1 text-xs font-bold text-mulberry-700">
                      Soal {index + 1} · {s.tipe === "pg" ? "Pilihan Ganda" : "Esai"}
                    </span>
                    {soalForm.length > 1 && (
                      <button
                        type="button"
                        onClick={() => hapusSoal(index)}
                        className="text-xs font-bold text-red-600 hover:underline"
                      >
                        Hapus Soal
                      </button>
                    )}
                  </div>

                  <textarea
                    required
                    value={s.pertanyaan}
                    onChange={(e) => updateSoal(index, { pertanyaan: e.target.value })}
                    placeholder="Tulis pertanyaan..."
                    rows={2}
                    className="mb-3 w-full rounded-xl border border-mulberry-700/15 bg-white px-4 py-3 text-sm outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                  />

                  {s.tipe === "pg" && (
                    <div className="mb-3 space-y-2">
                      {s.pilihan.map((p, pi) => (
                        <div key={pi} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={`jawaban-benar-${index}`}
                            checked={s.jawabanBenar === pi}
                            onChange={() => updateSoal(index, { jawabanBenar: pi })}
                            className="h-4 w-4 accent-mulberry-700"
                          />
                          <input
                            required
                            value={p}
                            onChange={(e) => updatePilihan(index, pi, e.target.value)}
                            placeholder={`Pilihan ${pi + 1}`}
                            className="flex-1 rounded-lg border border-mulberry-700/15 bg-white px-3 py-2 text-sm outline-none focus:border-mulberry-700"
                          />
                          {s.pilihan.length > 2 && (
                            <button
                              type="button"
                              onClick={() => hapusPilihan(index, pi)}
                              className="text-xs font-bold text-red-600"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => tambahPilihan(index)}
                        className="text-xs font-bold text-mulberry-700 hover:underline"
                      >
                        + Tambah Pilihan
                      </button>
                      <p className="text-xs text-ink/40">
                        Pilih radio button di sebelah jawaban yang benar.
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <label className="text-xs font-medium text-ink/60">Poin:</label>
                    <input
                      type="number"
                      min={1}
                      value={s.poin}
                      onChange={(e) => updateSoal(index, { poin: Number(e.target.value) })}
                      className="w-20 rounded-lg border border-mulberry-700/15 bg-white px-2 py-1 text-sm outline-none focus:border-mulberry-700"
                    />
                  </div>
                </div>
              ))}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => tambahSoal("pg")}
                  className="rounded-lg border border-mulberry-700/15 px-3 py-2 text-xs font-bold text-mulberry-700 transition hover:border-mulberry-700/35 hover:bg-mulberry-700/5"
                >
                  + Soal Pilihan Ganda
                </button>
                <button
                  type="button"
                  onClick={() => tambahSoal("esai")}
                  className="rounded-lg border border-mulberry-700/15 px-3 py-2 text-xs font-bold text-mulberry-700 transition hover:border-mulberry-700/35 hover:bg-mulberry-700/5"
                >
                  + Soal Esai
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-gold-500 px-6 py-3 text-sm font-bold text-[#3B0A1A] shadow-sm transition hover:bg-gold-400 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Menyimpan..." : "Simpan Asesmen"}
            </button>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}
          </form>
        </section>
      )}

      {/* Daftar Asesmen */}
      <section className="overflow-hidden rounded-[24px] border border-mulberry-700/10 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-mulberry-700/10 bg-cream-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-mulberry-700/60">Daftar Aktif</p>
            <h2 className="mt-1 text-lg font-bold text-ink">Asesmen yang Dibuat</h2>
          </div>
          <span className="w-fit rounded-full bg-mulberry-700 px-3 py-1.5 text-xs font-bold text-white">
            {asesmenList.length} Asesmen
          </span>
        </div>

        <div className="p-5 sm:p-6">
          {loading && (
            <div className="py-10 text-center">
              <div aria-hidden="true" className="mx-auto mb-3 h-8 w-8 animate-spin motion-reduce:animate-none rounded-full border-4 border-mulberry-700/20 border-t-mulberry-700" />
              <p role="status" className="text-sm text-ink/50">Memuat asesmen...</p>
            </div>
          )}

          {!loading && asesmenList.length === 0 && (
            <div className="rounded-2xl border border-dashed border-mulberry-700/20 bg-cream-100 px-4 py-8 text-center">
              <p className="text-sm font-medium text-ink/50">
                Belum ada asesmen yang dibuat.
              </p>
            </div>
          )}

          <div className="space-y-3">
            {asesmenList.map((a) => (
              <div
                key={a._id}
                className="flex flex-col gap-3 rounded-2xl border border-mulberry-700/10 bg-cream-100 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-ink">{a.judul}</h3>
                    <span className="rounded-full bg-mulberry-700/10 px-2.5 py-0.5 text-xs font-bold text-mulberry-700">
                      {a.mapel}
                    </span>
                    <span className="rounded-full bg-mulberry-700/10 px-2.5 py-0.5 text-xs font-bold text-mulberry-700">
                      {a.kelas}
                    </span>
                  </div>
                  <p className="text-xs text-ink/50">
                    {a.soal.length} soal · {a.durasiMenit} menit
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/dashboard/guru/asesmen/${a._id}`}
                    className="rounded-lg border border-mulberry-700/15 px-3 py-2 text-xs font-bold text-mulberry-700 transition hover:border-mulberry-700/35 hover:bg-mulberry-700/5"
                  >
                    Lihat Hasil
                  </Link>
                  <a
    href={`/api/guru/asesmen/${a._id}/export`}
   download
   className="rounded-lg border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-50"
>
  Unduh Excel
  </a>
                  <button
                    onClick={() => handleDelete(a._id)}
                    className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
                    
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}