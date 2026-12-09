"use client";

import { useEffect, useState } from "react";

interface Materi {
  _id: string;
  judul: string;
  deskripsi: string;
  mapel: string;
  tipeLampiran: "link" | "pdf";
  lampiranUrl: string;
  createdAt: string;
}

export default function MateriSiswaPage() {
  const [materiList, setMateriList] = useState<Materi[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/siswa/materi")
      .then((res) => res.json())
      .then((data) => setMateriList(Array.isArray(data) ? data : []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-full space-y-8">
      <section className="page-head">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-burgundy-900 sm:text-3xl">
            Materi
          </h1>
          <p className="text-xs text-burgundy-900/60 sm:text-sm">
            Materi pembelajaran untuk kelas Anda.
          </p>
          <div className="gold-rule mt-4" aria-hidden="true" />
        </div>
      </section>

      <section className="record-list sm:ml-6">
        <div className="p-5 sm:p-6">
          {loading && (
            <div className="py-10 text-center">
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-mulberry-700/20 border-t-mulberry-700" />
              <p className="text-sm text-ink/50">Memuat materi...</p>
            </div>
          )}

          {!loading && materiList.length === 0 && (
            <div className="rounded-lg border border-dashed border-mulberry-700/20 bg-cream-100 px-4 py-8 text-center">
              <p className="text-sm font-medium text-ink/50">Belum ada materi.</p>
            </div>
          )}

          <div className="space-y-4">
            {materiList.map((m, index) => (
              <div
                key={m._id}
                className={`flex flex-col gap-3 rounded-lg border bg-cream-100 sm:flex-row sm:items-center sm:justify-between ${
                  index === 0
                    ? "border-mulberry-700/25 p-5 sm:p-6"
                    : "border-mulberry-700/10 p-4"
                }`}
              >
                <div>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h3 className={index === 0 ? "text-lg font-bold text-ink" : "font-bold text-ink"}>{m.judul}</h3>
                    {index === 0 && <span className="gold-rule" aria-hidden="true" />}
                    <span className="rounded-full bg-mulberry-700/10 px-2.5 py-0.5 text-xs font-bold text-mulberry-700">
                      {m.mapel}
                    </span>
                  </div>
                  {m.deskripsi && (
                    <p className="mb-1 text-sm text-ink/60">{m.deskripsi}</p>
                  )}
                  <p className="text-xs text-ink/50">
                    Diunggah:{" "}
                    {new Date(m.createdAt).toLocaleDateString("id-ID", { dateStyle: "medium" })}
                  </p>
                </div>

                <a
                  href={m.lampiranUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center rounded-lg border border-mulberry-700/15 px-3 py-2 text-xs font-bold text-mulberry-700 transition-colors hover:border-mulberry-700/35 hover:bg-mulberry-700/5"
                >
                  {m.tipeLampiran === "pdf" ? "Lihat PDF" : "Buka Link"}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}