"use client";

import { useEffect, useState } from "react";
import { School } from "lucide-react";

interface Siswa {
  _id: string;
  name: string;
  email: string;
}

export default function KelasSayaPage() {
  const [kelasDiampu, setKelasDiampu] = useState<string[]>([]);
  const [activeKelas, setActiveKelas] = useState<string | null>(null);
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [loadingKelas, setLoadingKelas] = useState(true);
  const [loadingSiswa, setLoadingSiswa] = useState(false);

  useEffect(() => {
    async function loadKelas() {
      setLoadingKelas(true);
      const res = await fetch("/api/guru/kelas-saya");
      const data = await res.json();
      const list: string[] = Array.isArray(data.kelasDiampu) ? data.kelasDiampu : [];
      setKelasDiampu(list);
      setActiveKelas(list.length > 0 ? list[0] : null);
      setLoadingKelas(false);
    }
    loadKelas();
  }, []);

  useEffect(() => {
    if (!activeKelas) {
      setSiswaList([]);
      return;
    }
    async function loadSiswa() {
      setLoadingSiswa(true);
      const res = await fetch(`/api/guru/siswa?kelas=${encodeURIComponent(activeKelas!)}`);
      const data = await res.json();
      setSiswaList(Array.isArray(data) ? data : []);
      setLoadingSiswa(false);
    }
    loadSiswa();
  }, [activeKelas]);

  return (
    <main className="min-h-full space-y-8">
      {/* Header */}
      <section className="page-head">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-burgundy-900 sm:text-3xl">
            Kelas Saya
          </h1>
          <p className="text-xs text-burgundy-900/60 sm:text-sm">
            Pilih kelas yang Anda ampu untuk melihat daftar siswa.
          </p>
        </div>
      </section>

      {/* Loading kelas */}
      {loadingKelas && (
        <div className="rounded-lg border border-mulberry-700/10 bg-white px-6 py-14 text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-mulberry-700/20 border-t-mulberry-700" />
          <p className="text-sm font-medium text-ink/50">Memuat data kelas...</p>
        </div>
      )}

      {/* Belum diassign kelas apapun */}
      {!loadingKelas && kelasDiampu.length === 0 && (
        <div className="rounded-lg border border-dashed border-mulberry-700/20 px-6 py-16 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-mulberry-700/10 text-xl">
            <School size={28} aria-hidden="true" className="text-mulberry-700" />
          </div>
          <h3 className="font-bold text-ink">Belum ada kelas</h3>
          <p className="mt-1 text-sm text-ink/50">
            Akun Anda belum memiliki penugasan kelas. Hubungi administrator sekolah.
          </p>
        </div>
      )}

      {!loadingKelas && kelasDiampu.length > 0 && (
        <section className="space-y-8">
          {/* Tab pilih kelas */}
          <div className="record-list sm:ml-12">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-ink">Kelas yang Diampu</h2>
                <p className="text-xs text-ink/50">Pilih kelas untuk melihat daftar siswanya.</p>
              </div>
              <span className="rounded-full bg-mulberry-700/10 px-3 py-1 text-xs font-bold text-mulberry-700">
                {kelasDiampu.length} Kelas
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {kelasDiampu.map((nama) => (
                <button
                  key={nama}
                  onClick={() => setActiveKelas(nama)}
                  className={`min-h-12 rounded-lg border px-4 py-2.5 text-sm font-bold transition-colors ${
                    activeKelas === nama
                      ? "border-mulberry-700 bg-mulberry-700 text-white"
                      : "border-mulberry-700/10 bg-cream-100 text-ink/65 hover:border-mulberry-700/40 hover:bg-mulberry-700/10 hover:text-mulberry-700"
                  }`}
                >
                  {nama}
                </button>
              ))}
            </div>
          </div>

          {/* Table siswa */}
          <div className="record-list">
            <div className="spot flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <p className="meta">Daftar siswa</p>
                <h2 className="mt-1 text-lg font-bold text-white">{activeKelas}</h2>
                <div className="gold-rule mt-3" aria-hidden="true" />
              </div>
              <span className="w-fit rounded-full bg-white px-3 py-1.5 text-xs font-bold text-mulberry-700">
                {siswaList.length} Siswa
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead className="text-left meta">
                  <tr>
                    <th className="px-6 py-4 font-bold">Nama</th>
                    <th className="px-6 py-4 font-bold">Email</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingSiswa && (
                    <tr>
                      <td colSpan={2} className="px-6 py-10 text-center text-ink/50">
                        Memuat siswa...
                      </td>
                    </tr>
                  )}
                  {!loadingSiswa && siswaList.length === 0 && (
                    <tr>
                      <td colSpan={2} className="px-6 py-10 text-center text-ink/50">
                        Belum ada siswa di kelas ini.
                      </td>
                    </tr>
                  )}
                  {siswaList.map((s, index) => (
                    <tr
                      key={s._id}
                      className="border-t border-mulberry-700/[0.08] transition-colors hover:bg-mulberry-700/[0.035]"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className={index === 0 ? "flex h-10 w-10 items-center justify-center rounded-lg bg-mulberry-700/10 text-xs font-black text-mulberry-700" : "flex h-8 w-8 items-center justify-center rounded-lg bg-mulberry-700/10 text-[10px] font-black text-mulberry-700"}>
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="font-semibold text-ink">{s.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-ink/60">{s.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
