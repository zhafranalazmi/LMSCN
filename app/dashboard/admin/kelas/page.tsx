"use client";

import { useEffect, useState, FormEvent } from "react";

const JURUSAN_LIST = ["PPLG", "MPLB", "PM", "TJKT", "DKV", "Perhotelan"];
const TINGKAT_LIST = ["X", "XI", "XII"];

interface Kelas {
  _id: string;
  nama: string;
  tingkat: string;
  jurusan: string;
}

interface Siswa {
  _id: string;
  name: string;
  email: string;
  jurusan: string;
  kelas: string;
}

export default function KelasPage() {
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [tingkat, setTingkat] = useState("X");
  const [jurusan, setJurusan] = useState(JURUSAN_LIST[0]);

  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [importingExcel, setImportingExcel] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  // Modal edit kelas
  const [editTarget, setEditTarget] = useState<Kelas | null>(null);
  const [editNama, setEditNama] = useState("");
  const [editTingkat, setEditTingkat] = useState("X");
  const [editJurusan, setEditJurusan] = useState(JURUSAN_LIST[0]);
  const [editError, setEditError] = useState<string | null>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);

  // Modal lihat siswa
  const [viewTarget, setViewTarget] = useState<Kelas | null>(null);
  const [siswaDiKelas, setSiswaDiKelas] = useState<Siswa[]>([]);
  const [siswaLoading, setSiswaLoading] = useState(false);

  async function loadKelas() {
    setLoading(true);
    const res = await fetch("/api/admin/kelas");
    const data = await res.json();
    const list: Kelas[] = Array.isArray(data) ? data : [];
    setKelasList(list);
    setLoading(false);
  }

  useEffect(() => {
    loadKelas();
  }, []);

  const groupKeys = Array.from(
    new Set(kelasList.map((k) => `${k.tingkat} ${k.jurusan}`))
  ).sort((a, b) => {
    const [tingkatA, jurusanA] = a.split(" ");
    const [tingkatB, jurusanB] = b.split(" ");
    const jurusanDiff =
      JURUSAN_LIST.indexOf(jurusanA) - JURUSAN_LIST.indexOf(jurusanB);
    if (jurusanDiff !== 0) return jurusanDiff;
    return TINGKAT_LIST.indexOf(tingkatA) - TINGKAT_LIST.indexOf(tingkatB);
  });

  useEffect(() => {
    if (groupKeys.length === 0) {
      setActiveGroup(null);
      return;
    }
    if (!activeGroup || !groupKeys.includes(activeGroup)) {
      setActiveGroup(groupKeys[0]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kelasList]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/admin/kelas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tingkat, jurusan }),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message ?? "Gagal menambah kelas");
      return;
    }

    await loadKelas();
    setActiveGroup(`${tingkat} ${jurusan}`);
  }

  async function handleImportExcel(e: FormEvent) {
    e.preventDefault();
    if (!excelFile) return;
    setImportingExcel(true);
    setImportMessage(null);
    setImportError(null);

    const formData = new FormData();
    formData.append("file", excelFile);
    const res = await fetch("/api/admin/kelas/import", {
      method: "POST",
      body: formData,
    });
    const data = await res.json().catch(() => null);
    setImportingExcel(false);

    if (!res.ok) {
      setImportError(data?.message ?? "Gagal mengimpor kelas dari Excel");
      return;
    }

    setImportMessage(
      `${data.dibuat} kelas berhasil ditambahkan dari Excel (${data.dilewati} dilewati karena sudah ada).`
    );
    if (Array.isArray(data.gagal) && data.gagal.length > 0) {
      setImportError(data.gagal.join("\n"));
    }
    setExcelFile(null);
    loadKelas();
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus kelas ini?")) return;
    await fetch(`/api/admin/kelas/${id}`, { method: "DELETE" });
    loadKelas();
  }

  function openEdit(k: Kelas) {
    setEditTarget(k);
    setEditNama(k.nama);
    setEditTingkat(k.tingkat);
    setEditJurusan(k.jurusan);
    setEditError(null);
  }

  async function handleEditSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editTarget) return;
    setEditSubmitting(true);
    setEditError(null);

    const res = await fetch(`/api/admin/kelas/${editTarget._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nama: editNama,
        tingkat: editTingkat,
        jurusan: editJurusan,
      }),
    });

    setEditSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setEditError(data.message ?? "Gagal mengedit kelas");
      return;
    }

    setEditTarget(null);
    await loadKelas();
    setActiveGroup(`${editTingkat} ${editJurusan}`);
  }

  async function openView(k: Kelas) {
    setViewTarget(k);
    setSiswaLoading(true);
    const res = await fetch("/api/admin/siswa");
    const data = await res.json();
    const list: Siswa[] = Array.isArray(data) ? data : [];
    setSiswaDiKelas(list.filter((s) => s.kelas === k.nama));
    setSiswaLoading(false);
  }

  const kelasDiGroupAktif = kelasList.filter(
    (k) => `${k.tingkat} ${k.jurusan}` === activeGroup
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
            Manajemen Kelas
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
            Kelola daftar kelas berdasarkan tingkat dan jurusan.
          </p>
        </div>
      </section>

      {/* Form Tambah */}
      <section className="mb-6 rounded-[24px] border border-mulberry-700/10 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-1">
          <h2 className="text-base font-bold text-ink">Tambah Kelas Baru</h2>
          <p className="text-sm text-ink/55">
            Pilih tingkat dan jurusan untuk membuat kelas baru.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="grid flex-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                Tingkat
              </label>
              <select
                value={tingkat}
                onChange={(e) => setTingkat(e.target.value)}
                className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
              >
                {TINGKAT_LIST.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                Jurusan
              </label>
              <select
                value={jurusan}
                onChange={(e) => setJurusan(e.target.value)}
                className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
              >
                {JURUSAN_LIST.map((j) => (
                  <option key={j} value={j}>
                    {j}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-gold-500 px-6 py-3 text-sm font-bold text-[#3B0A1A] shadow-sm transition hover:bg-gold-400 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Menambah..." : "+ Tambah Kelas"}
          </button>
        </form>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}
      </section>

      {/* Import Excel */}
      <section className="mb-6 rounded-[24px] border border-mulberry-700/10 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-1">
          <h2 className="text-base font-bold text-ink">Tambah Kelas dari Excel</h2>
          <p className="text-sm text-ink/55">
            Unduh template, isi tingkat (X, XI, XII) dan jurusan, nomor urut
            boleh dikosongkan. Lalu unggah kembali, kelas yang sudah ada akan
            dilewati.
          </p>
        </div>

        <form onSubmit={handleImportExcel}>
          <input
            id="kelas-excel-file"
            type="file"
            accept=".xlsx"
            onChange={(e) => setExcelFile(e.target.files?.[0] ?? null)}
            className="sr-only"
          />
          <div className="flex flex-wrap gap-2">
            <a
              href="/api/admin/kelas/import"
              className="rounded-xl border border-mulberry-700/20 px-4 py-2.5 text-sm font-bold text-mulberry-700 transition hover:bg-mulberry-700/5"
            >
              Unduh Template
            </a>
            <label
              htmlFor="kelas-excel-file"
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
        {importError && (
          <p className="mt-2 whitespace-pre-line text-sm text-red-600">{importError}</p>
        )}
      </section>

      {/* Loading */}
      {loading && (
        <div className="rounded-[24px] border border-mulberry-700/10 bg-white px-6 py-14 text-center shadow-sm">
          <div aria-hidden="true" className="mx-auto mb-3 h-8 w-8 animate-spin motion-reduce:animate-none rounded-full border-4 border-mulberry-700/20 border-t-mulberry-700" />
          <p role="status" className="text-sm font-medium text-ink/50">Memuat data kelas...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && groupKeys.length === 0 && (
        <div className="rounded-[24px] border border-dashed border-mulberry-700/20 bg-white px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-mulberry-700/10 text-xl">
            🏫
          </div>
          <h3 className="font-bold text-ink">Belum ada kelas</h3>
          <p className="mt-1 text-sm text-ink/50">
            Tambahkan kelas pertama menggunakan formulir di atas.
          </p>
        </div>
      )}

      {!loading && groupKeys.length > 0 && (
        <section className="space-y-5">
          {/* Filter Jurusan */}
          <div className="rounded-[24px] border border-mulberry-700/10 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-ink">Kelompok Kelas</h2>
                <p className="text-xs text-ink/50">Pilih tingkat dan jurusan untuk melihat daftar kelas.</p>
              </div>
              <span className="rounded-full bg-mulberry-700/10 px-3 py-1 text-xs font-bold text-mulberry-700">
                {groupKeys.length} Grup
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {groupKeys.map((key) => (
                <button
                  key={key}
                  onClick={() => setActiveGroup(key)}
                  className={`rounded-xl border px-4 py-2.5 text-sm font-bold transition-all ${
                    activeGroup === key
                      ? "border-mulberry-700 bg-mulberry-700 text-white shadow-sm"
                      : "border-mulberry-700/10 bg-cream-100 text-ink/65 hover:border-mulberry-700/40 hover:bg-mulberry-700/10 hover:text-mulberry-700"
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-hidden rounded-[24px] border border-mulberry-700/10 bg-white shadow-sm">
            <div className="flex flex-col gap-3 border-b border-mulberry-700/10 bg-cream-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-mulberry-700/60">Daftar Aktif</p>
                <h2 className="mt-1 text-lg font-bold text-ink">{activeGroup}</h2>
              </div>
              <span className="w-fit rounded-full bg-mulberry-700 px-3 py-1.5 text-xs font-bold text-white">
                {kelasDiGroupAktif.length} Kelas
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-sm">
                <thead className="bg-cream-200/20 text-left text-xs uppercase tracking-wider text-ink/55">
                  <tr>
                    <th className="px-6 py-4 font-bold">Nama Kelas</th>
                    <th className="px-6 py-4 text-right font-bold">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {kelasDiGroupAktif.map((k, index) => (
                    <tr
                      key={k._id}
                      className="border-t border-mulberry-700/[0.08] transition hover:bg-mulberry-700/[0.035]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mulberry-700/10 text-xs font-black text-mulberry-700">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="font-semibold text-ink">{k.nama}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openView(k)}
                            className="rounded-lg bg-mulberry-700/10 px-3 py-2 text-xs font-bold text-mulberry-700 transition hover:bg-mulberry-700/20"
                          >
                            Lihat Siswa
                          </button>
                          <button
                            onClick={() => openEdit(k)}
                            className="rounded-lg border border-mulberry-700/15 px-3 py-2 text-xs font-bold text-mulberry-700 transition hover:border-mulberry-700/35 hover:bg-mulberry-700/5"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(k._id)}
                            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Modal Edit */}
      {editTarget && (
        <div role="dialog" aria-modal="true" aria-label="Edit kelas" className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 backdrop-blur-sm sm:items-center sm:px-4 sm:py-6">
          <div className="w-full max-w-md overflow-hidden rounded-[28px] bg-white shadow-2xl">
            <div className="bg-mulberry-800 px-6 py-5 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-white/60">Pengaturan Kelas</p>
              <h3 className="mt-1 text-xl font-bold">Edit Kelas</h3>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 p-6">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                  Nama Kelas
                </label>
                <input
                  required
                  value={editNama}
                  onChange={(e) => setEditNama(e.target.value)}
                  className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                    Tingkat
                  </label>
                  <select
                    value={editTingkat}
                    onChange={(e) => setEditTingkat(e.target.value)}
                    className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                  >
                    {TINGKAT_LIST.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                    Jurusan
                  </label>
                  <select
                    value={editJurusan}
                    onChange={(e) => setEditJurusan(e.target.value)}
                    className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                  >
                    {JURUSAN_LIST.map((j) => (
                      <option key={j} value={j}>{j}</option>
                    ))}
                  </select>
                </div>
              </div>

              {editError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {editError}
                </div>
              )}

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="rounded-xl px-5 py-3 text-sm font-bold text-ink/60 transition hover:bg-ink/5"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={editSubmitting}
                  className="rounded-xl bg-gold-500 px-5 py-3 text-sm font-bold text-[#3B0A1A] transition hover:bg-gold-400 disabled:opacity-60"
                >
                  {editSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Siswa */}
      {viewTarget && (
        <div role="dialog" aria-modal="true" aria-label="Daftar siswa kelas" className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 backdrop-blur-sm sm:items-center sm:px-4 sm:py-6">
          <div className="sheet-panel flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-b-none rounded-t-[28px] bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl sm:max-h-[85vh] sm:rounded-[28px] sm:pb-0">
            <div className="flex items-start justify-between bg-mulberry-800 px-6 py-5 text-white">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-white/60">Data Peserta Didik</p>
                <h3 className="mt-1 text-xl font-bold">Siswa {viewTarget.nama}</h3>
              </div>
              <button
                onClick={() => setViewTarget(null)}
                className="rounded-lg bg-white/10 px-3 py-2 text-sm font-bold transition hover:bg-white/20"
              >
                Tutup
              </button>
            </div>

            <div className="overflow-y-auto p-6">
              {siswaLoading && (
                <div className="py-10 text-center">
                  <div aria-hidden="true" className="mx-auto mb-3 h-8 w-8 animate-spin motion-reduce:animate-none rounded-full border-4 border-mulberry-700/20 border-t-mulberry-700" />
                  <p role="status" className="text-sm text-ink/50">Memuat data siswa...</p>
                </div>
              )}

              {!siswaLoading && siswaDiKelas.length === 0 && (
                <div className="py-10 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-200/30 text-lg">
                    👨‍🎓
                  </div>
                  <p className="font-semibold text-ink">Belum ada siswa</p>
                  <p className="mt-1 text-sm text-ink/50">
                    Belum ada siswa yang terdaftar di kelas ini.
                  </p>
                </div>
              )}

              {!siswaLoading && siswaDiKelas.length > 0 && (
                <div className="overflow-x-auto rounded-2xl border border-mulberry-700/10">
                  <table className="w-full text-sm">
                    <thead className="bg-cream-200/20 text-left text-xs uppercase tracking-wider text-ink/55">
                      <tr>
                        <th className="px-5 py-4 font-bold">Nama</th>
                        <th className="px-5 py-4 font-bold">Email</th>
                      </tr>
                    </thead>
                    <tbody>
                      {siswaDiKelas.map((s) => (
                        <tr key={s._id} className="border-t border-mulberry-700/[0.08]">
                          <td className="px-5 py-4 font-semibold text-ink">{s.name}</td>
                          <td className="px-5 py-4 text-ink/60">{s.email}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
