"use client";

import { useEffect, useState, FormEvent } from "react";
import { useSuperAdmin } from "@/components/shared/SuperAdminContext";

type Role = "kepsek" | "kurikulum" | "admins";

interface Akun {
  _id: string;
  name: string;
  email: string;
}

const ROLE_LABEL: Record<Role, string> = {
  kepsek: "Kepala Sekolah",
  kurikulum: "Kurikulum",
  admins: "Admin",
};

export default function AkunPage() {
  const isSuperAdmin = useSuperAdmin();
  const [activeRole, setActiveRole] = useState<Role>("kepsek");

  const [kepsekList, setKepsekList] = useState<Akun[]>([]);
  const [kurikulumList, setKurikulumList] = useState<Akun[]>([]);
  const [adminsList, setAdminsList] = useState<Akun[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [editTarget, setEditTarget] = useState<Akun | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [editSubmitting, setEditSubmitting] = useState(false);

  async function loadData() {
    setLoading(true);
    const requests = [
      fetch("/api/admin/kepsek"),
      fetch("/api/admin/kurikulum"),
      ...(isSuperAdmin ? [fetch("/api/admin/admins")] : []),
    ];
    const [kepsekRes, kurikulumRes, adminsRes] = await Promise.all(requests);
    const kepsekData = await kepsekRes.json();
    const kurikulumData = await kurikulumRes.json();
    setKepsekList(Array.isArray(kepsekData) ? kepsekData : []);
    setKurikulumList(Array.isArray(kurikulumData) ? kurikulumData : []);
    if (adminsRes) {
      const adminsData = await adminsRes.json();
      setAdminsList(Array.isArray(adminsData) ? adminsData : []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, [isSuperAdmin]);

  const currentList =
    activeRole === "kepsek"
      ? kepsekList
      : activeRole === "kurikulum"
        ? kurikulumList
        : adminsList;

  function resetForm() {
    setName("");
    setEmail("");
    setPassword("");
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch(`/api/admin/${activeRole}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    setSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.message ?? "Gagal menambah akun");
      return;
    }

    resetForm();
    loadData();
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus akun ini?")) return;
    await fetch(`/api/admin/${activeRole}/${id}`, { method: "DELETE" });
    loadData();
  }

  function openEdit(a: Akun) {
    setEditTarget(a);
    setEditName(a.name);
    setEditEmail(a.email);
    setEditPassword("");
    setEditError(null);
  }

  async function handleEditSubmit(e: FormEvent) {
    e.preventDefault();
    if (!editTarget) return;
    setEditSubmitting(true);
    setEditError(null);

    const res = await fetch(`/api/admin/${activeRole}/${editTarget._id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: editName,
        email: editEmail,
        password: editPassword || undefined,
      }),
    });

    setEditSubmitting(false);

    if (!res.ok) {
      const data = await res.json();
      setEditError(data.message ?? "Gagal mengedit akun");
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
            ADMINISTRASI AKUN
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Manajemen Akun Pengelola
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-white/75 sm:text-base">
            Kelola akun Kepala Sekolah dan Kurikulum.
          </p>
        </div>
      </section>

      {/* Tab pilih role */}
      <div className="mb-6 flex flex-wrap gap-2">
        {(isSuperAdmin ? (["kepsek", "kurikulum", "admins"] as Role[]) : (["kepsek", "kurikulum"] as Role[])).map((role) => (
          <button
            key={role}
            onClick={() => {
              setActiveRole(role);
              resetForm();
            }}
            className={`rounded-xl border px-5 py-2.5 text-sm font-bold transition-all ${
              activeRole === role
                ? "border-mulberry-700 bg-mulberry-700 text-white shadow-sm"
                : "border-mulberry-700/10 bg-white text-ink/65 hover:border-mulberry-700/40 hover:bg-mulberry-700/10 hover:text-mulberry-700"
            }`}
          >
            {ROLE_LABEL[role]}
          </button>
        ))}
      </div>

      {/* Form Tambah */}
      <section className="mb-6 rounded-[24px] border border-mulberry-700/10 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-col gap-1">
          <h2 className="text-base font-bold text-ink">
            Tambah Akun {ROLE_LABEL[activeRole]}
          </h2>
          <p className="text-sm text-ink/55">
            Isi data untuk membuat akun {ROLE_LABEL[activeRole]} baru.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="grid flex-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-ink/60">
                Nama
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={`Nama ${ROLE_LABEL[activeRole]}`}
                className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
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
                placeholder="nama@citranegara.sch.id"
                className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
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
                className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm font-medium text-ink outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-gold-500 px-6 py-3 text-sm font-bold text-[#3B0A1A] shadow-sm transition hover:bg-gold-400 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Menambah..." : `+ Tambah ${ROLE_LABEL[activeRole]}`}
          </button>
        </form>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}
      </section>

      {/* Table */}
      <section className="overflow-hidden rounded-[24px] border border-mulberry-700/10 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-mulberry-700/10 bg-cream-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-mulberry-700/60">Daftar Aktif</p>
            <h2 className="mt-1 text-lg font-bold text-ink">{ROLE_LABEL[activeRole]}</h2>
          </div>
          <span className="w-fit rounded-full bg-mulberry-700 px-3 py-1.5 text-xs font-bold text-white">
            {currentList.length} Akun
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-cream-200/20 text-left text-xs uppercase tracking-wider text-ink/55">
              <tr>
                <th className="px-6 py-4 font-bold">Nama</th>
                <th className="px-6 py-4 font-bold">Email</th>
                <th className="px-6 py-4 text-right font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={3} className="px-6 py-10 text-center text-ink/50">
                    Memuat...
                  </td>
                </tr>
              )}
              {!loading && currentList.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-10 text-center text-ink/50">
                    Belum ada akun {ROLE_LABEL[activeRole]}.
                  </td>
                </tr>
              )}
              {currentList.map((a, index) => (
                <tr
                  key={a._id}
                  className="border-t border-mulberry-700/[0.08] transition hover:bg-mulberry-700/[0.035]"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-mulberry-700/10 text-[10px] font-black text-mulberry-700">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="font-semibold text-ink">{a.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-ink/60">{a.email}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => openEdit(a)}
                        className="rounded-lg border border-mulberry-700/15 px-3 py-2 text-xs font-bold text-mulberry-700 transition hover:border-mulberry-700/35 hover:bg-mulberry-700/5"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(a._id)}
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
      </section>

      {/* Modal Edit */}
      {editTarget && (
        <div role="dialog" aria-modal="true" aria-label="Edit akun" className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 backdrop-blur-sm sm:items-center sm:px-4 sm:py-6">
          <div className="sheet-panel max-h-[92dvh] w-full max-w-sm overflow-y-auto rounded-b-none rounded-t-[28px] bg-white pb-[env(safe-area-inset-bottom)] shadow-2xl sm:max-h-[85vh] sm:rounded-[28px] sm:pb-0">
            <div className="bg-mulberry-800 px-6 py-5 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-white/60">Data Akun</p>
              <h3 className="mt-1 text-xl font-bold">Edit {ROLE_LABEL[activeRole]}</h3>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 p-6">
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