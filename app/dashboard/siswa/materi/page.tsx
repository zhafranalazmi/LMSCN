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
    <main className="min-h-full rounded-[28px] bg-cream-200 p-4 sm:p-6 lg:p-8">
      <section className="mb-6 overflow-hidden rounded-[24px] bg-mulberry-800 px-6 py-7 text-white shadow-lg sm:px-8">
        <div className="max-w-3xl">
          <span className="mb-3 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wider">
            PORTAL SISWA
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Materi
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
            Materi pembelajaran untuk kelas Anda.
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-[24px] border border-mulberry-700/10 bg-white shadow-sm">
        <div className="p-5 sm:p-6">
          {loading && (
            <div className="py-10 text-center">
              <div aria-hidden="true" className="mx-auto mb-3 h-8 w-8 animate-spin motion-reduce:animate-none rounded-full border-4 border-mulberry-700/20 border-t-mulberry-700" />
              <p role="status" className="text-sm text-ink/50">Memuat materi...</p>
            </div>
          )}

          {!loading && materiList.length === 0 && (
            <div className="rounded-2xl border border-dashed border-mulberry-700/20 bg-cream-100 px-4 py-8 text-center">
              <p className="text-sm font-medium text-ink/50">Belum ada materi.</p>
            </div>
          )}

          <div className="space-y-3">
            {materiList.map((m) => (
              <div
                key={m._id}
                className="flex flex-col gap-3 rounded-2xl border border-mulberry-700/10 bg-cream-100 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-ink">{m.judul}</h3>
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
                  className="rounded-lg border border-mulberry-700/15 px-3 py-2 text-xs font-bold text-mulberry-700 transition hover:border-mulberry-700/35 hover:bg-mulberry-700/5"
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