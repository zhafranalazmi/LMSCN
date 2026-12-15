"use client";

import { useEffect, useState, FormEvent } from "react";

interface Mapel {
  _id: string;
  nama: string;
}

export default function MapelPage() {
  const [mapelList, setMapelList] = useState<Mapel[]>([]);
  const [loading, setLoading] = useState(true);

  const [namaMapelBaru, setNamaMapelBaru] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [menambahOtomatis, setMenambahOtomatis] = useState(false);
  const [pesanOtomatis, setPesanOtomatis] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [importingExcel, setImportingExcel] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  async function loadMapel() {
    setLoading(true);
    const res = await fetch("/api/admin/mapel");
    const data = await res.json();
    setMapelList(Array.isArray(data) ? data : []);
    setLoading(false);
  }

  useEffect(() => {
    loadMapel();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/admin/mapel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nama: namaMapelBaru }),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message ?? "Gagal menambah mapel");
      return;
    }

    setNamaMapelBaru("");
    loadMapel();
  }

  async function handleTambahOtomatis() {
    setMenambahOtomatis(true);
    setError(null);
    setPesanOtomatis(null);

    const res = await fetch("/api/admin/mapel/otomatis", { method: "POST" });
    const data = await res.json().catch(() => null);
    setMenambahOtomatis(false);

    if (!res.ok) {
      setError(data?.message ?? "Gagal menambah mapel otomatis");
      return;
    }

    setPesanOtomatis(
      data.dibuat > 0
        ? `${data.dibuat} mapel bawaan berhasil ditambahkan (${data.dilewati} sudah ada sebelumnya).`
        : "Semua mapel bawaan sudah ada di daftar, tidak ada yang ditambahkan."
    );
    loadMapel();
  }

  async function handleImportExcel(e: FormEvent) {
    e.preventDefault();
    if (!excelFile) return;
    setImportingExcel(true);
    setImportMessage(null);
    setImportError(null);

    const formData = new FormData();
    formData.append("file", excelFile);
    const res = await fetch("/api/admin/mapel/import", {
      method: "POST",
      body: formData,
    });
    const data = await res.json().catch(() => null);
    setImportingExcel(false);

    if (!res.ok) {
      setImportError(data?.message ?? "Gagal mengimpor mapel dari Excel");
      return;
    }

    setImportMessage(
      `${data.dibuat} mapel berhasil ditambahkan dari Excel (${data.dilewati} dilewati karena sudah ada).`
    );
    setExcelFile(null);
    loadMapel();
  }

  async function handleDelete(id: string) {
    if (
      !confirm(
        "Hapus mapel ini? Mapel ini akan dilepas dari semua guru yang mengajarnya."
      )
    )
      return;
    await fetch(`/api/admin/mapel/${id}`, { method: "DELETE" });
    loadMapel();
  }

  const filteredMapel = mapelList.filter((m) =>
    m.nama.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-full rounded-[28px] bg-cream-200 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <section className="mb-6 overflow-hidden rounded-[24px] bg-mulberry-800 px-6 py-7 text-white shadow-lg sm:px-8">
        <div className="max-w-3xl">
          <span className="mb-3 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wider">
            PORTAL ADMIN
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Manajemen Mata Pelajaran
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
            Kelola daftar mata pelajaran yang tersedia untuk penugasan guru.
          </p>
        </div>
      </section>

      {/* Form Tambah */}
      <section className="mb-6 rounded-[24px] border border-mulberry-700/10 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-bold text-ink">Tambah Mapel Baru</h2>
            <p className="text-sm text-ink/55">
              Masukkan nama mata pelajaran yang belum ada di daftar, atau
              tambahkan semua mapel bawaan (umum + produktif tiap jurusan)
              sekaligus.
            </p>
          </div>
          <button
            type="button"
            onClick={handleTambahOtomatis}
            disabled={menambahOtomatis}
            className="shrink-0 rounded-xl border border-mulberry-700/25 px-5 py-3 text-sm font-bold text-mulberry-700 transition hover:bg-mulberry-700/5 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {menambahOtomatis ? "Menambahkan..." : "Tambah Mapel Otomatis"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <input
            required
            value={namaMapelBaru}
            onChange={(e) => setNamaMapelBaru(e.target.value)}
            placeholder="Nama mapel, misal: Matematika"
            className="flex-1 rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-gold-500 px-6 py-3 text-sm font-bold text-[#3B0A1A] shadow-sm transition hover:bg-gold-400 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Menambah..." : "+ Tambah Mapel"}
          </button>
        </form>

        {pesanOtomatis && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700"
          >
            {pesanOtomatis}
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}
      </section>

      {/* Import Excel */}
      <section className="mb-6 rounded-[24px] border border-mulberry-700/10 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-1">
          <h2 className="text-base font-bold text-ink">Tambah Mapel dari Excel</h2>
          <p className="text-sm text-ink/55">
            Unduh template, isi nama mapel di kolom pertama, lalu unggah
            kembali. Mapel yang sudah ada akan dilewati.
          </p>
        </div>

        <form onSubmit={handleImportExcel}>
          <input
            id="mapel-excel-file"
            type="file"
            accept=".xlsx"
            onChange={(e) => setExcelFile(e.target.files?.[0] ?? null)}
            className="sr-only"
          />
          <div className="flex flex-wrap gap-2">
            <a
              href="/api/admin/mapel/import"
              className="rounded-xl border border-mulberry-700/20 px-4 py-2.5 text-sm font-bold text-mulberry-700 transition hover:bg-mulberry-700/5"
            >
              Unduh Template
            </a>
            <label
              htmlFor="mapel-excel-file"
              className="cursor-pointer rounded-xl border border-mulberry-700/20 px-4 py-2.5 text-sm font-bold text-mulberry-700 transition hover:bg-mulberry-700/5"
            >
              Pilih File Excel
            </label>
            <button
              type="submit"
              disabled={!excelFile || importingExcel}
              className="rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-bold text-[#3B0A1A] transition hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {importingExcel ? "Mengimpor..." : "Masukkan Excel"}
            </button>
          </div>
        </form>
        {excelFile && (
          <p className="mt-2 text-xs text-ink/60">File dipilih: {excelFile.name}</p>
        )}
        {importMessage && (
          <p role="status" className="mt-3 text-sm font-semibold text-emerald-700">
            {importMessage}
          </p>
        )}
        {importError && <p className="mt-2 text-sm text-red-600">{importError}</p>}
      </section>

      {/* Table */}
      <section className="overflow-hidden rounded-[24px] border border-mulberry-700/10 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-mulberry-700/10 bg-cream-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-mulberry-700/60">Daftar Aktif</p>
            <h2 className="mt-1 text-lg font-bold text-ink">Semua Mapel</h2>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Cari mapel" inputMode="search" placeholder="Cari mapel..."
              className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-2 text-sm outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10 sm:w-56"
            />
            <span className="w-fit shrink-0 rounded-full bg-mulberry-700 px-3 py-1.5 text-xs font-bold text-white">
              {mapelList.length} Mapel
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-sm">
            <thead className="bg-cream-200/20 text-left text-xs uppercase tracking-wider text-ink/55">
              <tr>
                <th className="px-6 py-4 font-bold">Nama Mapel</th>
                <th className="px-6 py-4 text-right font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={2} className="px-6 py-10 text-center text-ink/50">
                    Memuat...
                  </td>
                </tr>
              )}
              {!loading && mapelList.length === 0 && (
                <tr>
                  <td colSpan={2} className="px-6 py-10 text-center text-ink/50">
                    Belum ada mapel.
                  </td>
                </tr>
              )}
              {!loading && mapelList.length > 0 && filteredMapel.length === 0 && (
                <tr>
                  <td colSpan={2} className="px-6 py-10 text-center text-ink/50">
                    Tidak ditemukan.
                  </td>
                </tr>
              )}
              {filteredMapel.map((m, index) => (
                <tr
                  key={m._id}
                  className="border-t border-mulberry-700/[0.08] transition hover:bg-mulberry-700/[0.035]"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-mulberry-700/10 text-[10px] font-black text-mulberry-700">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="font-semibold text-ink">{m.nama}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => handleDelete(m._id)}
                      className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}