"use client";

import { useEffect, useState } from "react";

interface Tugas {
  _id: string;
  judul: string;
  deskripsi: string;
  mapel: string;
  deadline: string;
  tipeLampiran: "link" | "pdf";
  lampiranUrl: string;
  sudahKumpul: boolean;
  nilai: number | null;
  statusPengumpulan: "belum_dinilai" | "sudah_dinilai" | null;
}

export default function TugasSiswaPage() {
  const [tugasList, setTugasList] = useState<Tugas[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSubmit, setActiveSubmit] = useState<string | null>(null);
  const [tipeKumpul, setTipeKumpul] = useState<"link" | "pdf">("link");
  const [linkUrl, setLinkUrl] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingLabel, setUploadingLabel] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    const res = await fetch("/api/siswa/tugas");
    const data = await res.json();
    setTugasList(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  function sudahLewatDeadline(deadline: string) {
    return new Date(deadline).getTime() < Date.now();
  }

  function openSubmit(id: string) {
    setActiveSubmit(id);
    setTipeKumpul("link");
    setLinkUrl("");
    setPdfFile(null);
    setError(null);
  }

  async function handleKumpul(tugasId: string) {
    setError(null);

    if (tipeKumpul === "link" && !linkUrl) {
      setError("Link wajib diisi");
      return;
    }
    if (tipeKumpul === "pdf" && !pdfFile) {
      setError("File PDF wajib dipilih");
      return;
    }

    setSubmitting(true);

    let lampiranUrl = linkUrl;

    if (tipeKumpul === "pdf" && pdfFile) {
      setUploadingLabel("Mengunggah PDF...");
      const formData = new FormData();
      formData.append("file", pdfFile);

      const uploadRes = await fetch("/api/siswa/upload", {
        method: "POST",
        body: formData,
      });

      setUploadingLabel(null);
      const uploadData = await uploadRes.json();

      if (!uploadRes.ok) {
        setError(uploadData.message ?? "Gagal mengunggah PDF");
        setSubmitting(false);
        return;
      }

      lampiranUrl = uploadData.url;
    }

    const res = await fetch(`/api/siswa/tugas/${tugasId}/kumpul`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipeLampiran: tipeKumpul, lampiranUrl }),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message ?? "Gagal mengumpulkan tugas");
      return;
    }

    setActiveSubmit(null);
    loadData();
  }

  return (
    <main className="min-h-full space-y-6">
      <section className="page-head">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-burgundy-900 sm:text-3xl">
            Tugas
          </h1>
          <p className="text-xs text-burgundy-900/60 sm:text-sm">
            Daftar tugas dari guru untuk kelas Anda.
          </p>
        </div>
      </section>

      <section className="record-list">
        <div className="p-5 sm:p-6">
          {loading && (
            <div className="py-10 text-center">
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-mulberry-700/20 border-t-mulberry-700" />
              <p className="text-sm text-ink/50">Memuat tugas...</p>
            </div>
          )}

          {!loading && tugasList.length === 0 && (
            <div className="rounded-lg border border-dashed border-mulberry-700/20 bg-cream-100 px-4 py-8 text-center">
              <p className="text-sm font-medium text-ink/50">Belum ada tugas.</p>
            </div>
          )}

          <div className="space-y-5">
            {tugasList.map((t, index) => {
              const lewat = sudahLewatDeadline(t.deadline);
              return (
                <div key={t._id} className={`rounded-lg border bg-cream-100 ${index === 0 ? "border-mulberry-700/25 p-5" : "border-mulberry-700/10 p-4"}`}>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <h3 className={index === 0 ? "text-lg font-bold text-ink" : "font-bold text-ink"}>{t.judul}</h3>
                        {index === 0 && <span className="gold-rule" aria-hidden="true" />}
                        <span className="rounded-full bg-mulberry-700/10 px-2.5 py-0.5 text-xs font-bold text-mulberry-700">
                          {t.mapel}
                        </span>
                        {t.sudahKumpul ? (
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              t.statusPengumpulan === "sudah_dinilai"
                                ? "bg-green-100 text-green-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {t.statusPengumpulan === "sudah_dinilai"
                              ? `Nilai: ${t.nilai}`
                              : "Menunggu Penilaian"}
                          </span>
                        ) : lewat ? (
                          <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-600">
                            Lewat Deadline
                          </span>
                        ) : null}
                      </div>
                      {t.deskripsi && (
                        <p className="mb-1 text-sm text-ink/60">{t.deskripsi}</p>
                      )}
                      <p className="text-xs text-ink/50">
                        Deadline:{" "}
                        {new Date(t.deadline).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={t.lampiranUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-12 items-center rounded-lg border border-mulberry-700/15 px-3 py-2 text-xs font-bold text-mulberry-700 transition-colors hover:border-mulberry-700/35 hover:bg-mulberry-700/5"
                      >
                        {t.tipeLampiran === "pdf" ? "Lihat PDF" : "Buka Link"}
                      </a>
                      {!t.sudahKumpul && (
                        <button
                          type="button"
                          onClick={() => openSubmit(t._id)}
                          className="inline-flex min-h-12 items-center rounded-lg bg-gold-500 px-3 py-2 text-xs font-bold text-[#3B0A1A] transition-colors hover:bg-gold-400"
                        >
                          Kumpulkan
                        </button>
                      )}
                    </div>
                  </div>

                  {activeSubmit === t._id && (
                    <div className="mt-6 space-y-4 border-t border-mulberry-700/10 pt-5 sm:ml-12">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setTipeKumpul("link")}
                          className={`rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                            tipeKumpul === "link"
                              ? "border-mulberry-700 bg-mulberry-700 text-white"
                              : "border-mulberry-700/10 bg-white text-ink/65"
                          }`}
                        >
                          Link
                        </button>
                        <button
                          type="button"
                          onClick={() => setTipeKumpul("pdf")}
                          className={`rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                            tipeKumpul === "pdf"
                              ? "border-mulberry-700 bg-mulberry-700 text-white"
                              : "border-mulberry-700/10 bg-white text-ink/65"
                          }`}
                        >
                          Unggah PDF
                        </button>
                      </div>

                      {tipeKumpul === "link" ? (
                        <input
                          type="url"
                          value={linkUrl}
                          onChange={(e) => setLinkUrl(e.target.value)}
                          placeholder="https://drive.google.com/..."
                          className="w-full rounded-lg border border-mulberry-700/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-mulberry-700"
                        />
                      ) : (
                        <input
                          type="file"
                          accept="application/pdf"
                          onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                          className="w-full rounded-lg border border-mulberry-700/15 bg-white px-4 py-2.5 text-sm outline-none file:mr-3 file:rounded-lg file:border-0 file:bg-mulberry-700 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
                        />
                      )}

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleKumpul(t._id)}
                          disabled={submitting}
                          className="rounded-lg bg-gold-500 px-4 py-2 text-xs font-bold text-[#3B0A1A] transition-colors hover:bg-gold-400 disabled:opacity-60"
                        >
                          {submitting ? (uploadingLabel ?? "Mengirim...") : "Kirim Tugas"}
                        </button>
                        <button
                          onClick={() => setActiveSubmit(null)}
                          className="rounded-lg px-4 py-2 text-xs font-bold text-ink/60 hover:bg-ink/5"
                        >
                          Batal
                        </button>
                      </div>

                      {error && <p className="text-xs text-red-600">{error}</p>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}