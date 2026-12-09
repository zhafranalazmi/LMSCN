"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";

type Entitas = "siswa" | "guru";
type Filter = "semua" | "kelas";

interface ExportOptions {
  kelas: string[];
}

const FILTER_LABELS: Record<Filter, string> = {
  semua: "Keseluruhan",
  kelas: "Per kelas",
};

export default function DataExportPanel({ roleLabel }: { roleLabel: string }) {
  const [options, setOptions] = useState<ExportOptions | null>(null);
  const [entitas, setEntitas] = useState<Entitas>("siswa");
  const [filter, setFilter] = useState<Filter>("semua");
  const [nilai, setNilai] = useState("");
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/laporan/data?options=1")
      .then(async (response) => {
        if (!response.ok) throw new Error("Pilihan data tidak dapat dimuat.");
        setOptions(await response.json());
      })
      .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Terjadi kesalahan."))
      .finally(() => setLoading(false));
  }, []);

  const filters: Filter[] = ["semua", "kelas"];

  let values: { value: string; label: string }[] = [];
  if (options) {
    if (filter === "kelas") values = options.kelas.map((item) => ({ value: item, label: item }));
  }

  async function download() {
    setDownloading(true);
    setError("");
    try {
      const params = new URLSearchParams({ entitas, filter });
      if (filter !== "semua") params.set("nilai", nilai);
      const response = await fetch(`/api/laporan/data?${params.toString()}`);
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message ?? "File tidak dapat diunduh.");
      }
      const file = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = file;
      link.download = `data-${entitas}-${filter}.xlsx`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(file), 1000);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "File tidak dapat diunduh.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <main className="min-h-full space-y-8">
      <section className="page-head">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-bold tracking-tight text-burgundy-900 sm:text-3xl">Unduh Data</h1>
          <p className="text-xs text-burgundy-900/60 sm:text-sm">
          Ekspor data siswa atau guru ke file Excel untuk satu kelas atau keseluruhan.
        </p>
          <div className="gold-rule mt-4" aria-hidden="true" />
        </div>
      </section>

      <section className="max-w-3xl sm:ml-12">
        <div className="grid gap-6 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-ink">
            Jenis data
            <select
              value={entitas}
              onChange={(event) => {
                setEntitas(event.target.value as Entitas);
                setFilter("semua");
                setNilai("");
              }}
              className="mt-2 w-full rounded-lg border border-mulberry-700/15 bg-cream-100 px-4 py-3 font-normal outline-none focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
            >
              <option value="siswa">Data siswa</option>
              <option value="guru">Data guru</option>
            </select>
          </label>
          <label className="block text-sm font-semibold text-ink">
            Pilihan unduhan
            <select
              value={filter}
              onChange={(event) => {
                setFilter(event.target.value as Filter);
                setNilai("");
              }}
              className="mt-2 w-full rounded-lg border border-mulberry-700/15 bg-cream-100 px-4 py-3 font-normal outline-none focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
            >
              {filters.map((item) => <option key={item} value={item}>{FILTER_LABELS[item]}</option>)}
            </select>
          </label>
          {filter !== "semua" && (
            <label className="block text-sm font-semibold text-ink sm:col-span-2">
              {FILTER_LABELS[filter]}
              <select
                value={nilai}
                onChange={(event) => setNilai(event.target.value)}
                disabled={loading || values.length === 0}
                className="mt-2 w-full rounded-lg border border-mulberry-700/15 bg-cream-100 px-4 py-3 font-normal outline-none focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10 disabled:opacity-60"
              >
                <option value="">{loading ? "Memuat pilihan..." : "Pilih..."}</option>
                {values.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
          )}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={download}
            disabled={loading || downloading || (filter !== "semua" && !nilai)}
            className="inline-flex items-center gap-2 rounded-lg bg-gold-500 px-5 py-3 text-sm font-bold text-[#3B0A1A] transition-colors hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={20} aria-hidden="true" />
            {downloading ? "Menyiapkan file..." : "Unduh Excel"}
          </button>
          {loading && <span className="text-sm text-ink/60">Memuat pilihan data...</span>}
          {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
        </div>
      </section>
    </main>
  );
}