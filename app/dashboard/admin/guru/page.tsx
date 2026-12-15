"use client";

import { useEffect, useState, FormEvent } from "react";

interface Guru {
  _id: string;
  name: string;
  email: string;
  nip?: string;
  mapel: string[];
  kelasDiampu: string[];
  pengajaran?: Pengajaran[];
}

interface Pengajaran {
  mapel: string;
  kelas: string[];
}

interface Mapel {
  _id: string;
  nama: string;
}

interface Kelas {
  _id: string;
  nama: string;
}

function AssignmentSelector({
  mapelList,
  kelasList,
  value,
  onChange,
  search,
  onSearchChange,
}: {
  mapelList: Mapel[];
  kelasList: Kelas[];
  value: Pengajaran[];
  onChange: (next: Pengajaran[]) => void;
  search: string;
  onSearchChange: (next: string) => void;
}) {
  const [kelasSearch, setKelasSearch] = useState("");
  const [mapelAktif, setMapelAktif] = useState("");
  const filteredMapel = mapelList.filter((item) =>
    item.nama.toLowerCase().includes(search.toLowerCase())
  );
  const filteredKelas = kelasList.filter((item) =>
    item.nama.toLowerCase().includes(kelasSearch.toLowerCase())
  );
  const mapelTerpilih = value.find((item) => item.mapel === mapelAktif) ?? value[0];

  function setMapel(nama: string, checked: boolean) {
    if (checked) {
      onChange([...value, { mapel: nama, kelas: [] }]);
      setMapelAktif(nama);
    } else {
      onChange(value.filter((item) => item.mapel !== nama));
    }
  }

  function setKelas(mapel: string, kelas: string, checked: boolean) {
    onChange(
      value.map((item) =>
        item.mapel === mapel
          ? {
              ...item,
              kelas: checked
                ? [...item.kelas, kelas]
                : item.kelas.filter((nama) => nama !== kelas),
            }
          : item
      )
    );
  }

  useEffect(() => {
    if (!value.some((item) => item.mapel === mapelAktif)) {
      setMapelAktif(value[0]?.mapel ?? "");
    }
  }, [mapelAktif, value]);

  return (
    <div>
      <input
        type="text"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        aria-label="Cari mata pelajaran" inputMode="search" placeholder="Cari mata pelajaran..."
        className="mb-2 w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-2.5 text-sm outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
      />
      <div className="max-h-36 space-y-2 overflow-y-auto rounded-xl border border-mulberry-700/10 bg-cream-100 p-3">
        {filteredMapel.length === 0 && (
          <p className="text-sm text-ink/50">Tidak ditemukan.</p>
        )}
        {filteredMapel.map((item) => {
          const assignment = value.find((entry) => entry.mapel === item.nama);
          return (
            <label key={item._id} className="flex cursor-pointer items-center gap-2 rounded-lg border border-mulberry-700/10 bg-white p-3 text-sm font-bold text-ink">
                <input
                  type="checkbox"
                  checked={!!assignment}
                  onChange={(event) => setMapel(item.nama, event.target.checked)}
                  className="accent-mulberry-700"
                />
                {item.nama}
            </label>
          );
        })}
      </div>
      <div className="mt-4">
        <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
          Atur Kelas untuk Mapel
        </label>
        <select
          value={mapelTerpilih?.mapel ?? ""}
          onChange={(event) => setMapelAktif(event.target.value)}
          disabled={value.length === 0}
          className="mb-2 w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-2.5 text-sm outline-none focus:border-mulberry-700 disabled:opacity-60"
        >
          {value.length === 0 && <option value="">Pilih mapel terlebih dahulu</option>}
          {value.map((item) => (
            <option key={item.mapel} value={item.mapel}>
              {item.mapel} ({item.kelas.length} kelas)
            </option>
          ))}
        </select>
        {mapelTerpilih && (
          <>
            <input
              type="text"
              value={kelasSearch}
              onChange={(event) => setKelasSearch(event.target.value)}
              aria-label="Cari kelas" inputMode="search" placeholder="Cari kelas..."
              className="mb-2 w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-2.5 text-sm outline-none focus:border-mulberry-700"
            />
            <div className="max-h-44 overflow-y-auto rounded-xl border border-mulberry-700/10 bg-cream-100 p-3">
              {kelasList.length === 0 ? (
                <p className="text-sm text-ink/50">Belum ada kelas.</p>
              ) : filteredKelas.length === 0 ? (
                <p className="text-sm text-ink/50">Tidak ditemukan.</p>
              ) : (
                <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredKelas.map((kelas) => (
                    <label key={kelas._id} className="flex cursor-pointer items-center gap-2 text-sm text-ink/75">
                      <input
                        type="checkbox"
                        checked={mapelTerpilih.kelas.includes(kelas.nama)}
                        onChange={(event) => setKelas(mapelTerpilih.mapel, kelas.nama, event.target.checked)}
                        className="accent-mulberry-700"
                      />
                      {kelas.nama}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function GuruPage() {
  const [guruList, setGuruList] = useState<Guru[]>([]);
  const [mapelList, setMapelList] = useState<Mapel[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [nip, setNip] = useState("");
  const [password, setPassword] = useState("");
  const [selectedPengajaran, setSelectedPengajaran] = useState<Pengajaran[]>([]);
  const [searchMapel, setSearchMapel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [excelFile, setExcelFile] = useState<File | null>(null);
  const [importingExcel, setImportingExcel] = useState(false);
  const [importMessage, setImportMessage] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const [editTarget, setEditTarget] = useState<Guru | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editNip, setEditNip] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editPengajaran, setEditPengajaran] = useState<Pengajaran[]>([]);
  const [editSearchMapel, setEditSearchMapel] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);

  async function loadData() {
    setLoading(true);
    const [guruRes, mapelRes, kelasRes] = await Promise.all([
      fetch("/api/admin/guru"),
      fetch("/api/admin/mapel"),
      fetch("/api/admin/kelas"),
    ]);
    const guruData = await guruRes.json();
    const mapelData = await mapelRes.json();
    const kelasData = await kelasRes.json();
    setGuruList(Array.isArray(guruData) ? guruData : []);
    setMapelList(Array.isArray(mapelData) ? mapelData : []);
    setKelasList(Array.isArray(kelasData) ? kelasData : []);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/admin/guru", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        nip,
        password,
        pengajaran: selectedPengajaran,
      }),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message ?? "Gagal menambah guru");
      return;
    }

    setName("");
    setEmail("");
    setNip("");
    setPassword("");
    setSelectedPengajaran([]);
    setSearchMapel("");
    loadData();
  }

  async function handleExcelImport(e: FormEvent) {
    e.preventDefault();
    if (!excelFile) return;

    setImportingExcel(true);
    setImportMessage(null);
    setImportError(null);
    const formData = new FormData();
    formData.append("file", excelFile);

    try {
      const res = await fetch("/api/admin/guru/import", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        const rowErrors = data.errors?.map(
          (item: { row: number; message: string }) => `Baris ${item.row}: ${item.message}`
        );
        setImportError(
          [data.message ?? "Gagal mengimpor data guru", ...(rowErrors ?? [])].join("\n")
        );
        return;
      }

      setImportMessage(
        `${data.imported} guru berhasil ditambahkan${data.errors?.length ? `; ${data.errors.length} baris dilewati` : ""}.`
      );
      setImportError(
        data.errors?.length
          ? data.errors.map((item: { row: number; message: string }) => `Baris ${item.row}: ${item.message}`).join("\n")
          : null
      );
      setExcelFile(null);
      const input = document.getElementById("guru-excel-file") as HTMLInputElement | null;
      if (input) input.value = "";
      loadData();
    } catch {
      setImportError("Tidak dapat terhubung ke server untuk mengimpor file.");
    } finally {
      setImportingExcel(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus guru ini?")) return;
    await fetch(`/api/admin/guru/${id}`, { method: "DELETE" });
    loadData();
  }

  function openEdit(g: Guru) {
    setEditTarget(g);
    setEditName(g.name);
    setEditEmail(g.email);
    setEditNip(g.nip ?? "");
    setEditPassword("");
    setEditPengajaran(
      g.pengajaran ?? (g.mapel ?? []).map((mapel) => ({ mapel, kelas: g.kelasDiampu ?? [] }))
    );
    setEditSearchMapel("");
    setEditError(null);
  }

  async function handleEditSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editTarget) return;
    setEditSubmitting(true);
    setEditError(null);

    const res = await fetch(`/api/admin/guru/${editTarget._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editName,
        email: editEmail,
        nip: editNip,
        password: editPassword || undefined,
        pengajaran: editPengajaran,
      }),
    });

    setEditSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setEditError(data.message ?? "Gagal mengedit guru");
      return;
    }

    setEditTarget(null);
    loadData();
  }

  return (
    <main className="min-h-full rounded-[28px] bg-cream-200 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <section className="mb-6 overflow-hidden rounded-[24px] bg-mulberry-800 px-6 py-7 text-white shadow-lg sm:px-8">
        <div className="max-w-3xl">
          <span className="mb-3 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wider">
            PORTAL ADMIN
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Manajemen Guru
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
            Kelola data guru, mata pelajaran, dan kelas yang diampu.
          </p>
        </div>
      </section>

      <section className="mb-6 rounded-[24px] border border-mulberry-700/10 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4">
          <h2 className="text-base font-bold text-ink">Impor Guru dari Excel</h2>
          <p className="mt-1 text-sm text-ink/55">
            Gunakan template dengan kolom Nama, Email, NIP, Password, Mata Pelajaran, dan Kelas Diampu. Pisahkan beberapa mata pelajaran atau kelas dengan koma.
          </p>
        </div>
        <form onSubmit={handleExcelImport} className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            id="guru-excel-file"
            type="file"
            accept=".xlsx"
            onChange={(e) => setExcelFile(e.target.files?.[0] ?? null)}
            className="sr-only"
          />
          <div className="flex flex-wrap gap-2">
            <label
              htmlFor="guru-excel-file"
              className="cursor-pointer rounded-xl border border-mulberry-700/20 px-4 py-2.5 text-sm font-bold text-mulberry-700 transition hover:bg-mulberry-700/5"
            >
              Pilih File Excel
            </label>
            <a
              href="/api/admin/guru/import"
              className="rounded-xl border border-mulberry-700/20 px-4 py-2.5 text-sm font-bold text-mulberry-700 transition hover:bg-mulberry-700/5"
            >
              Unduh Template
            </a>
            <button
              type="submit"
              disabled={!excelFile || importingExcel}
              className="rounded-xl bg-gold-500 px-4 py-2.5 text-sm font-bold text-[#3B0A1A] transition hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {importingExcel ? "Mengimpor..." : "Masukkan Excel"}
            </button>
          </div>
        </form>
        {excelFile && <p className="mt-2 text-xs text-ink/60">File dipilih: {excelFile.name}</p>}
        {importMessage && <p className="mt-3 whitespace-pre-line text-sm font-semibold text-emerald-700">{importMessage}</p>}
        {importError && <p className="mt-2 whitespace-pre-line text-sm text-red-600">{importError}</p>}
      </section>

      {/* Form Tambah Guru */}
      <section className="mb-6 rounded-[24px] border border-mulberry-700/10 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-1">
          <h2 className="text-base font-bold text-ink">Tambah Guru</h2>
          <p className="text-sm text-ink/55">
            Isi data guru, pilih mata pelajaran, dan kelas yang diampu.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4 flex flex-wrap items-end gap-4">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                Nama
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama guru"
                className="rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                Email
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="guru@citranegara.sch.id"
                className="rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                NIP (untuk login)
              </label>
              <input
                value={nip}
                onChange={(e) => setNip(e.target.value)}
                inputMode="numeric"
                placeholder="NIP guru"
                className="rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                Password Awal
              </label>
              <input
                required
                type="password" autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Buat password awal"
                className="rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
              />
            </div>
          </div>

          <div className="mb-4">
            <div className="mb-2 flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wide text-ink/60">
                Mapel dan Kelas yang Diampu
              </label>
              <span className="text-xs font-bold text-mulberry-700">
                {selectedPengajaran.length} mapel dipilih
              </span>
            </div>
            {mapelList.length === 0 ? (
              <p className="text-sm text-ink/55">
                Belum ada mapel. Tambahkan dulu di halaman{" "}
                <a href="/dashboard/admin/mapel" className="font-semibold text-mulberry-700 underline">
                  Manajemen Mapel
                </a>.
              </p>
            ) : (
              <AssignmentSelector
                mapelList={mapelList}
                kelasList={kelasList}
                value={selectedPengajaran}
                onChange={setSelectedPengajaran}
                search={searchMapel}
                onSearchChange={setSearchMapel}
              />
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-gold-500 px-6 py-3 text-sm font-bold text-[#3B0A1A] shadow-sm transition hover:bg-gold-400 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Menambah..." : "+ Tambah Guru"}
          </button>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}
        </form>
      </section>

      {/* Daftar Guru */}
      <div className="overflow-hidden rounded-[24px] border border-mulberry-700/10 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-mulberry-700/10 bg-cream-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-mulberry-700/60">Daftar Aktif</p>
            <h2 className="mt-1 text-lg font-bold text-ink">Semua Guru</h2>
          </div>
          <span className="w-fit rounded-full bg-mulberry-700 px-3 py-1.5 text-xs font-bold text-white">
            {guruList.length} Guru
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-cream-200/20 text-left text-xs uppercase tracking-wider text-ink/55">
              <tr>
                <th className="px-6 py-4 font-bold">Nama</th>
                <th className="px-6 py-4 font-bold">Email</th>
                <th className="px-6 py-4 font-bold">NIP</th>
                <th className="px-6 py-4 font-bold">Mapel</th>
                <th className="px-6 py-4 font-bold">Kelas Diampu</th>
                <th className="px-6 py-4 text-right font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-ink/50">
                    Memuat...
                  </td>
                </tr>
              )}
              {!loading && guruList.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-ink/50">
                    Belum ada guru.
                  </td>
                </tr>
              )}
              {guruList.map((g) => (
                <tr
                  key={g._id}
                  className="border-t border-mulberry-700/[0.08] transition hover:bg-mulberry-700/[0.035]"
                >
                  <td className="px-6 py-4 font-semibold text-ink">{g.name}</td>
                  <td className="px-6 py-4 text-ink/60">{g.email}</td>
                  <td className="px-6 py-4 text-ink/60">{g.nip || "-"}</td>
                  <td className="px-6 py-4 text-ink/60">
                    {g.pengajaran?.length
                      ? g.pengajaran.map((item) => `${item.mapel} (${item.kelas.join(", ") || "belum ada kelas"})`).join("; ")
                      : g.mapel?.join(", ") || "-"}
                  </td>
                  <td className="px-6 py-4 text-ink/60">
                    {g.kelasDiampu && g.kelasDiampu.length > 0 ? g.kelasDiampu.join(", ") : "-"}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEdit(g)}
                        className="rounded-lg border border-mulberry-700/15 px-3 py-2 text-xs font-bold text-mulberry-700 transition hover:border-mulberry-700/35 hover:bg-mulberry-700/5"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(g._id)}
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

      {/* Modal Edit Guru */}
      {editTarget && (
        <div role="dialog" aria-modal="true" aria-label="Edit guru" className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 backdrop-blur-sm sm:items-center sm:px-4 sm:py-6">
          <div className="sheet-panel flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-b-none rounded-t-[28px] bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl sm:max-h-[85vh] sm:rounded-[28px] sm:pb-0">
            <div className="bg-mulberry-800 px-6 py-5 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-white/60">Data Guru</p>
              <h3 className="mt-1 text-xl font-bold">Edit Guru</h3>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 overflow-y-auto p-6">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                  Nama
                </label>
                <input
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                  Email
                </label>
                <input
                  required
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                  NIP (untuk login)
                </label>
                <input
                  value={editNip}
                  onChange={(e) => setEditNip(e.target.value)}
                  inputMode="numeric"
                  placeholder="Kosongkan kalau belum ada"
                  className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                  Password Baru (opsional)
                </label>
                <input
                  type="password" autoComplete="new-password"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="Kosongkan kalau gak diubah"
                  className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                  Mapel dan Kelas yang Diampu
                </label>
                <AssignmentSelector
                  mapelList={mapelList}
                  kelasList={kelasList}
                  value={editPengajaran}
                  onChange={setEditPengajaran}
                  search={editSearchMapel}
                  onSearchChange={setEditSearchMapel}
                />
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
                  {editSubmitting ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}