"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import type { PengajaranGuru } from "@/lib/pengajaranGuru";

interface Tugas {
  _id: string;
  judul: string;
  deskripsi: string;
  mapel: string;
  kelas: string;
  deadline: string;
  tipeLampiran: "link" | "pdf";
  lampiranUrl: string;
}

export default function TugasPage() {
  const [tugasList, setTugasList] = useState<Tugas[]>([]);
  const [mapelSaya, setMapelSaya] = useState<string[]>([]);
  const [pengajaranSaya, setPengajaranSaya] = useState<PengajaranGuru[]>([]);
  const [loading, setLoading] = useState(true);

  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [mapel, setMapel] = useState("");
  const [kelas, setKelas] = useState("");
  const [deadline, setDeadline] = useState("");
  const [tipeLampiran, setTipeLampiran] = useState<"link" | "pdf">("link");
  const [linkUrl, setLinkUrl] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingLabel, setUploadingLabel] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    const [meRes, tugasRes] = await Promise.all([
      fetch("/api/guru/me"),
      fetch("/api/guru/tugas"),
    ]);
    const meData = await meRes.json();
    const tugasData = await tugasRes.json();

    setMapelSaya(Array.isArray(meData.mapel) ? meData.mapel : []);
    setPengajaranSaya(Array.isArray(meData.pengajaran) ? meData.pengajaran : []);
    setTugasList(Array.isArray(tugasData) ? tugasData : []);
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
    setDeadline("");
    setLinkUrl("");
    setPdfFile(null);
    setTipeLampiran("link");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (tipeLampiran === "link" && !linkUrl) {
      setError("Link lampiran wajib diisi");
      return;
    }
    if (tipeLampiran === "pdf" && !pdfFile) {
      setError("File PDF wajib dipilih");
      return;
    }

    setSubmitting(true);

    let lampiranUrl = linkUrl;

    if (tipeLampiran === "pdf" && pdfFile) {
      setUploadingLabel("Mengunggah PDF...");
      const formData = new FormData();
      formData.append("file", pdfFile);

      const uploadRes = await fetch("/api/guru/upload", {
        method: "POST",
        body: formData,
      });

      setUploadingLabel(null);

      if (!uploadRes.ok) {
        const data = await uploadRes.json();
        setError(data.message ?? "Gagal mengunggah PDF");
        setSubmitting(false);
        return;
      }

      const uploadData = await uploadRes.json();
      lampiranUrl = uploadData.url;
    }

    const res = await fetch("/api/guru/tugas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        judul,
        deskripsi,
        mapel,
        kelas,
        deadline,
        tipeLampiran,
        lampiranUrl,
      }),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message ?? "Gagal membuat tugas");
      return;
    }

    resetForm();
    loadData();
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus tugas ini?")) return;
    await fetch(`/api/guru/tugas/${id}`, { method: "DELETE" });
    loadData();
  }

  const tidakBisaBuatTugas = mapelSaya.length === 0 || !pengajaranSaya.some((item) => item.kelas.length > 0);

  return (
    <main className="min-h-full space-y-6">
      {/* Header */}
      <section className="page-head">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-burgundy-900 sm:text-3xl">
            Tugas
          </h1>
          <p className="text-xs text-burgundy-900/60 sm:text-sm">
            Buat dan kelola tugas untuk mata pelajaran serta kelas yang Anda ampu.
          </p>
        </div>
      </section>

      {tidakBisaBuatTugas && !loading && (
        <div className="mb-6 rounded-lg border border-mulberry-700/10 bg-mulberry-700/10 px-4 py-3 text-sm text-mulberry-700">
          Akun Anda belum memiliki penugasan mata pelajaran atau kelas. Hubungi administrator sekolah.
          sebelum membuat tugas.
        </div>
      )}

      {!tidakBisaBuatTugas && (
        <section className="mb-6">
          <div className="mb-5 flex flex-col gap-1">
            <h2 className="text-base font-bold text-ink">Tugas Baru</h2>
            <p className="text-sm text-ink/55">
              Isi detail tugas dan pilih jenis lampiran.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block meta">
                Judul Tugas
              </label>
              <input
                required
                value={judul}
                onChange={(e) => setJudul(e.target.value)}
                placeholder="Misal: Latihan Soal Bab 3"
                className="w-full rounded-lg border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition-colors focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
              />
            </div>

            <div>
              <label className="mb-2 block meta">
                Deskripsi (opsional)
              </label>
              <textarea
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Instruksi tambahan untuk siswa..."
                rows={3}
                className="w-full rounded-lg border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm outline-none transition-colors focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-2 block meta">
                  Mapel
                </label>
                <select
                  value={mapel}
                  onChange={(e) => setMapel(e.target.value)}
                  className="w-full rounded-lg border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition-colors focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                >
                  {mapelSaya.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block meta">
                  Kelas
                </label>
                <select
                  value={kelas}
                  onChange={(e) => setKelas(e.target.value)}
                  className="w-full rounded-lg border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition-colors focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                >
                  {kelasTersedia.map((k) => (
                    <option key={k} value={k}>{k}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block meta">
                  Deadline
                </label>
                <input
                  required
                  type="datetime-local"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full rounded-lg border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition-colors focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block meta">
                Jenis Lampiran
              </label>
              <div className="mb-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setTipeLampiran("link")}
                  className={`min-h-12 rounded-lg border px-4 py-2.5 text-sm font-bold transition-colors ${
                    tipeLampiran === "link"
                      ? "border-mulberry-700 bg-mulberry-700 text-white"
                      : "border-mulberry-700/10 bg-cream-100 text-ink/65 hover:border-mulberry-700/40"
                  }`}
                >
                  Link
                </button>
                <button
                  type="button"
                  onClick={() => setTipeLampiran("pdf")}
                  className={`min-h-12 rounded-lg border px-4 py-2.5 text-sm font-bold transition-colors ${
                    tipeLampiran === "pdf"
                      ? "border-mulberry-700 bg-mulberry-700 text-white"
                      : "border-mulberry-700/10 bg-cream-100 text-ink/65 hover:border-mulberry-700/40"
                  }`}
                >
                  Unggah PDF
                </button>
              </div>

              {tipeLampiran === "link" ? (
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="w-full rounded-lg border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm outline-none transition-colors focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                />
              ) : (
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                  className="w-full rounded-lg border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm outline-none transition-colors file:mr-3 file:rounded-lg file:border-0 file:bg-mulberry-700 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
                />
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-gold rounded-lg bg-gold-500 px-6 py-3 text-sm font-bold text-[#3B0A1A] transition-[color,background-color,border-color,box-shadow,transform] hover:bg-gold-400 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (uploadingLabel ?? "Menyimpan...") : "+ Buat Tugas"}
            </button>

            {error && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}
          </form>
        </section>
      )}

      {/* Daftar Tugas */}
      <section className="record-list sm:ml-12">
        <div className="flex flex-col gap-3 border-b border-mulberry-700/10 bg-cream-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="meta">Daftar aktif</p>
            <h2 className="mt-1 text-lg font-bold text-ink">Tugas yang Dibuat</h2>
          </div>
          <span className="w-fit rounded-full bg-mulberry-700 px-3 py-1.5 text-xs font-bold text-white">
            {tugasList.length} Tugas
          </span>
        </div>

        <div className="p-4 sm:p-6">
          {loading && (
            <div className="py-10 text-center">
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-mulberry-700/20 border-t-mulberry-700" />
              <p className="text-sm text-ink/50">Memuat tugas...</p>
            </div>
          )}

          {!loading && tugasList.length === 0 && (
            <div className="rounded-lg border border-dashed border-mulberry-700/20 bg-cream-100 px-4 py-8 text-center">
              <p className="text-sm font-medium text-ink/50">
                Belum ada tugas yang dibuat.
              </p>
            </div>
          )}

          <div className="space-y-4">
            {tugasList.map((t, idx) => {
              const sorotan = idx === 0;
              return (
                <div
                  key={t._id}
                  className={`flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between ${
                    sorotan
                      ? "spot border-transparent p-5"
                      : "border-mulberry-700/10 bg-cream-100"
                  }`}
                >
                  <div>
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <h3 className={sorotan ? "font-bold text-white sm:text-lg" : "font-bold text-ink"}>{t.judul}</h3>
                      <span className={sorotan ? "rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold text-white" : "rounded-full bg-mulberry-700/10 px-2.5 py-0.5 text-xs font-bold text-mulberry-700"}>
                        {t.mapel}
                      </span>
                      <span className={sorotan ? "rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold text-white" : "rounded-full bg-mulberry-700/10 px-2.5 py-0.5 text-xs font-bold text-mulberry-700"}>
                        {t.kelas}
                      </span>
                    </div>
                    {sorotan && <div className="gold-rule mb-2 mt-1" aria-hidden="true" />}
                    {t.deskripsi && (
                      <p className={sorotan ? "mb-1 text-sm text-white/75" : "mb-1 text-sm text-ink/60"}>{t.deskripsi}</p>
                    )}
                    <p className={sorotan ? "text-xs text-white/60" : "text-xs text-ink/50"}>
                      Deadline: {new Date(t.deadline).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/dashboard/guru/tugas/${t._id}`}
                      className={sorotan
                        ? "flex min-h-12 items-center rounded-lg border border-white/40 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/10"
                        : "flex min-h-12 items-center rounded-lg border border-mulberry-700/15 px-3 py-2 text-xs font-bold text-mulberry-700 transition-colors hover:border-mulberry-700/35 hover:bg-mulberry-700/5"}
                    >
                      Lihat Pengumpulan
                    </Link>

                    {t.lampiranUrl && (
                      <a
                        href={t.lampiranUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={sorotan
                          ? "flex min-h-12 items-center rounded-lg border border-white/40 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/10"
                          : "flex min-h-12 items-center rounded-lg border border-mulberry-700/15 px-3 py-2 text-xs font-bold text-mulberry-700 transition-colors hover:border-mulberry-700/35 hover:bg-mulberry-700/5"}
                      >
                        {t.tipeLampiran === "pdf" ? "Lihat PDF" : "Buka Link"}
                      </a>
                    )}

                    <button
                      onClick={() => handleDelete(t._id)}
                      className={sorotan
                        ? "min-h-12 rounded-lg border border-white/40 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/10"
                        : "min-h-12 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition-colors hover:bg-red-50"}
                    >
                      Hapus
                    </button>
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
