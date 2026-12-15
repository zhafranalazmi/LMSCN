"use client";

import { useEffect, useState, useCallback, useRef, ReactNode } from "react";
import { createPortal } from "react-dom";
import { useParams, useRouter } from "next/navigation";

interface Soal {
  _id: string;
  tipe: "pg" | "esai";
  pertanyaan: string;
  pilihan: string[];
  poin: number;
}

interface Asesmen {
  _id: string;
  judul: string;
  durasiMenit: number;
  soal: Soal[];
}

// Menutupi seluruh layout dashboard (sidebar + navbar).
// Dirender lewat portal ke <body> (di dalam div .dash supaya aturan
// mode gelap dashboard tetap berlaku): halaman ini dibungkus
// PageTransition yang beranimasi clip-path, dan clip-path pada leluhur
// membuat elemen fixed di dalamnya terpotong mengikuti kotak leluhur
// yang tingginya kolaps — itu penyebab layar putih saat klik Kerjakan.
function LayarPenuh({ children }: { children: ReactNode }) {
  const [wadah, setWadah] = useState<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = document.createElement("div");
    el.className = "dash";
    document.body.appendChild(el);
    setWadah(el);
    return () => {
      document.body.removeChild(el);
    };
  }, []);

  if (!wadah) return null;

  return createPortal(
    <div id="layar-ujian" className="fixed inset-0 z-[100] overflow-y-auto bg-cream-200">
      {children}
    </div>,
    wadah,
  );
}

export default function KerjakanAsesmenPage() {
  const params = useParams();
  const router = useRouter();
  const asesmenId = params.id as string;

  const [asesmen, setAsesmen] = useState<Asesmen | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorAwal, setErrorAwal] = useState<string | null>(null);
  const [jawaban, setJawaban] = useState<Record<string, { jawabanPg?: number; jawabanEsai?: string }>>({});
  const [waktuMulai, setWaktuMulai] = useState<number | null>(null);
  const [sisaDetik, setSisaDetik] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [keluarFullscreen, setKeluarFullscreen] = useState(false);
  // Navigasi satu soal per layar: soal aktif, tanda ragu-ragu per soal,
  // dan peringatan kalau jawaban masih kosong.
  const [soalAktif, setSoalAktif] = useState(0);
  const [ragu, setRagu] = useState<Record<string, boolean>>({});
  const [peringatan, setPeringatan] = useState<string | null>(null);
  const [konfirmasiKumpul, setKonfirmasiKumpul] = useState(false);
  const sudahSubmit = useRef(false);

  useEffect(() => {
    fetch(`/api/siswa/asesmen/${asesmenId}`)
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json();
          setErrorAwal(data.message ?? "Gagal memuat asesmen");
          return null;
        }
        return res.json();
      })
      .then((data) => {
        if (data) setAsesmen(data); // timer BELUM mulai di sini
      })
      .finally(() => setLoading(false));
  }, [asesmenId]);

  async function mulaiUjian() {
    if (!asesmen) return;
    try {
      await document.documentElement.requestFullscreen();
    } catch {
      // fullscreen ditolak/tidak didukung, ujian tetap jalan
    }
    setWaktuMulai(Date.now());
    setSisaDetik(asesmen.durasiMenit * 60);
  }

  // Pantau keluar/masuk fullscreen
  useEffect(() => {
    const handler = () => setKeluarFullscreen(!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  // Keluar fullscreen saat halaman ditinggalkan
  useEffect(() => {
    return () => {
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    };
  }, []);

  const handleSubmit = useCallback(async () => {
    if (sudahSubmit.current || !asesmen || !waktuMulai) return;
    sudahSubmit.current = true;
    setSubmitting(true);

    const jawabanArray = asesmen.soal.map((s) => ({
      soalId: s._id,
      tipe: s.tipe,
      jawabanPg: jawaban[s._id]?.jawabanPg ?? null,
      jawabanEsai: jawaban[s._id]?.jawabanEsai ?? "",
    }));

    const res = await fetch(`/api/siswa/asesmen/${asesmenId}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jawaban: jawabanArray, waktuMulai: new Date(waktuMulai).toISOString() }),
    });

    setSubmitting(false);

    if (res.ok) {
      router.push("/dashboard/siswa/asesmen");
    } else {
      sudahSubmit.current = false;
      const data = await res.json();
      alert(data.message ?? "Gagal mengumpulkan jawaban");
    }
  }, [asesmen, waktuMulai, jawaban, asesmenId, router]);

  useEffect(() => {
    if (!waktuMulai) return;
    if (sisaDetik <= 0) {
      handleSubmit();
      return;
    }
    const interval = setInterval(() => {
      setSisaDetik((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [sisaDetik, waktuMulai, handleSubmit]);

  function formatWaktu(detik: number) {
    const m = Math.floor(detik / 60);
    const s = detik % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function sudahDijawab(s: Soal) {
    const j = jawaban[s._id];
    return s.tipe === "pg"
      ? j?.jawabanPg !== undefined && j?.jawabanPg !== null
      : !!j?.jawabanEsai?.trim();
  }

  function gulirKeAtas() {
    document.getElementById("layar-ujian")?.scrollTo({ top: 0 });
  }

  function lompatKeSoal(index: number) {
    setPeringatan(null);
    setKonfirmasiKumpul(false);
    setSoalAktif(index);
    gulirKeAtas();
  }

  // Ke soal berikutnya hanya boleh kalau soal ini sudah dijawab.
  function keSoalBerikutnya() {
    if (!asesmen) return;
    const s = asesmen.soal[soalAktif];
    if (s && !sudahDijawab(s)) {
      setPeringatan(
        `Jawaban soal ${soalAktif + 1} masih kosong. Isi dulu sebelum lanjut ke soal berikutnya.`,
      );
      return;
    }
    lompatKeSoal(Math.min(soalAktif + 1, asesmen.soal.length - 1));
  }

  function toggleRagu(soalId: string) {
    setRagu((prev) => ({ ...prev, [soalId]: !prev[soalId] }));
    setKonfirmasiKumpul(false);
  }

  // Kumpulkan manual: jawaban kosong memblokir dan melompat ke soal
  // kosong pertama; soal ragu-ragu minta konfirmasi sekali.
  // (Submit otomatis karena waktu habis tetap jalan lewat handleSubmit.)
  function cobaKumpulkan() {
    if (!asesmen) return;
    const kosong = asesmen.soal.findIndex((s) => !sudahDijawab(s));
    if (kosong !== -1) {
      setSoalAktif(kosong);
      setKonfirmasiKumpul(false);
      setPeringatan(
        `Masih ada jawaban kosong di soal ${kosong + 1}. Isi dulu sebelum mengumpulkan.`,
      );
      gulirKeAtas();
      return;
    }
    const nomorRagu = asesmen.soal
      .map((s, i) => (ragu[s._id] ? i + 1 : null))
      .filter((n): n is number => n !== null);
    if (nomorRagu.length > 0 && !konfirmasiKumpul) {
      setKonfirmasiKumpul(true);
      setPeringatan(
        `Masih ada soal ragu-ragu: nomor ${nomorRagu.join(", ")}. Periksa lagi lewat nomor soal di atas, atau tekan Tetap Kumpulkan kalau sudah yakin.`,
      );
      return;
    }
    setPeringatan(null);
    handleSubmit();
  }

  if (loading) {
    return (
      <LayarPenuh>
        <main className="flex min-h-full items-center justify-center p-4">
          <div className="rounded-[24px] border border-mulberry-700/10 bg-white px-10 py-14 text-center shadow-sm">
            <div aria-hidden="true" className="mx-auto mb-3 h-8 w-8 animate-spin motion-reduce:animate-none rounded-full border-4 border-mulberry-700/20 border-t-mulberry-700" />
            <p role="status" className="text-sm font-medium text-ink/50">Memuat soal...</p>
          </div>
        </main>
      </LayarPenuh>
    );
  }

  if (errorAwal || !asesmen) {
    return (
      <LayarPenuh>
        <main className="flex min-h-full items-center justify-center p-4">
          <div className="max-w-md rounded-[24px] border border-red-200 bg-red-50 px-8 py-12 text-center">
            <p className="mb-4 text-sm font-medium text-red-600">
              {errorAwal ?? "Asesmen tidak ditemukan"}
            </p>
            <button
              onClick={() => router.push("/dashboard/siswa/asesmen")}
              className="rounded-xl bg-mulberry-700 px-5 py-2.5 text-sm font-bold text-white"
            >
              Kembali
            </button>
          </div>
        </main>
      </LayarPenuh>
    );
  }

  // Layar sebelum ujian dimulai
  if (!waktuMulai) {
    return (
      <LayarPenuh>
        <main className="flex min-h-full items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-[24px] border border-mulberry-700/10 bg-white p-8 text-center shadow-sm">
            <span className="mb-3 inline-flex rounded-full bg-mulberry-700/10 px-3 py-1 text-xs font-bold tracking-wider text-mulberry-700">
              SIAP MENGERJAKAN
            </span>
            <h1 className="mb-2 font-display text-2xl font-bold text-ink">
              {asesmen.judul}
            </h1>
            <p className="mb-6 text-sm text-ink/60">
              {asesmen.soal.length} soal · {asesmen.durasiMenit} menit. Ujian akan tampil
              dalam layar penuh dan waktu mulai berjalan setelah Anda menekan tombol di bawah.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => router.push("/dashboard/siswa/asesmen")}
                className="flex-1 rounded-xl border border-mulberry-700/15 px-5 py-3 text-sm font-bold text-mulberry-700 hover:bg-mulberry-700/5"
              >
                Kembali
              </button>
              <button
                onClick={mulaiUjian}
                className="flex-1 rounded-xl bg-gold-500 px-5 py-3 text-sm font-bold text-[#3B0A1A] shadow-sm transition hover:bg-gold-400 active:scale-[0.98]"
              >
                Mulai Ujian
              </button>
            </div>
          </div>
        </main>
      </LayarPenuh>
    );
  }

  return (
    <LayarPenuh>
      {/* Bar atas: judul + timer, tetap terlihat saat scroll */}
      <div className="sticky top-0 z-10 bg-mulberry-800 px-4 py-3 text-white shadow-lg sm:px-8">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">
              Sedang dikerjakan
            </p>
            <h1 className="truncate font-display text-base font-bold sm:text-lg">
              {asesmen.judul}
            </h1>
          </div>
          <div className="shrink-0 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">
              Sisa Waktu
            </p>
            <p
              className={`font-display text-xl font-bold ${
                sisaDetik <= 60 ? "text-red-200" : ""
              }`}
            >
              {formatWaktu(sisaDetik)}
            </p>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
        {keluarFullscreen && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <span>Anda keluar dari mode layar penuh.</span>
            <button
              onClick={() => document.documentElement.requestFullscreen().catch(() => {})}
              className="shrink-0 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white"
            >
              Kembali ke Layar Penuh
            </button>
          </div>
        )}

        {/* Navigasi nomor soal + progres */}
        <div className="mb-4 rounded-[24px] border border-mulberry-700/10 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-ink/60">
            <span>
              Terjawab {asesmen.soal.filter(sudahDijawab).length} dari {asesmen.soal.length} soal
            </span>
            <span className="flex items-center gap-3">
              <span className="flex items-center gap-1.5">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded bg-mulberry-700/20" /> Sudah dijawab
              </span>
              <span className="flex items-center gap-1.5">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded bg-amber-400" /> Ragu-ragu
              </span>
            </span>
          </div>
          <div
            aria-hidden="true"
            className="mb-3 h-2 overflow-hidden rounded-full bg-mulberry-700/10"
          >
            <div
              className="h-full rounded-full bg-gold-500 transition-all duration-300"
              style={{
                width: `${asesmen.soal.length ? (asesmen.soal.filter(sudahDijawab).length / asesmen.soal.length) * 100 : 0}%`,
              }}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {asesmen.soal.map((s, index) => {
              const aktif = index === soalAktif;
              const ditandaiRagu = !!ragu[s._id];
              const terjawab = sudahDijawab(s);
              return (
                <button
                  key={s._id}
                  type="button"
                  onClick={() => lompatKeSoal(index)}
                  aria-current={aktif ? "true" : undefined}
                  aria-label={`Ke soal ${index + 1}${terjawab ? ", sudah dijawab" : ", belum dijawab"}${ditandaiRagu ? ", ragu-ragu" : ""}`}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mulberry-700/50 ${
                    aktif
                      ? "bg-mulberry-700 text-white shadow-sm"
                      : ditandaiRagu
                        ? "bg-amber-400 text-amber-950 hover:bg-amber-300"
                        : terjawab
                          ? "bg-mulberry-700/10 text-mulberry-700 hover:bg-mulberry-700/20"
                          : "border border-mulberry-700/15 bg-white text-ink/60 hover:border-mulberry-700/40"
                  }`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Satu soal per layar */}
        {(() => {
          const s = asesmen.soal[soalAktif];
          if (!s) return null;
          const terakhir = soalAktif === asesmen.soal.length - 1;
          return (
            <>
              <section className="rounded-[24px] border border-mulberry-700/10 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-mulberry-700/10 px-3 py-1 text-xs font-bold text-mulberry-700">
                    Soal {soalAktif + 1} dari {asesmen.soal.length}
                  </span>
                  {ragu[s._id] && (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                      Ragu-ragu
                    </span>
                  )}
                </div>
                <p className="mb-4 font-semibold text-ink">{s.pertanyaan}</p>

                {s.tipe === "pg" ? (
                  <div className="space-y-2">
                    {s.pilihan.map((p, pi) => (
                      <label
                        key={pi}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                          jawaban[s._id]?.jawabanPg === pi
                            ? "border-mulberry-700 bg-mulberry-700/5"
                            : "border-mulberry-700/10 bg-cream-100 hover:border-mulberry-700/30"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`soal-${s._id}`}
                          checked={jawaban[s._id]?.jawabanPg === pi}
                          onChange={() => {
                            setJawaban((prev) => ({ ...prev, [s._id]: { jawabanPg: pi } }));
                            setPeringatan(null);
                            setKonfirmasiKumpul(false);
                          }}
                          className="h-4 w-4 accent-mulberry-700"
                        />
                        <span className="text-ink">{p}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <textarea
                    value={jawaban[s._id]?.jawabanEsai ?? ""}
                    onChange={(e) => {
                      setJawaban((prev) => ({ ...prev, [s._id]: { jawabanEsai: e.target.value } }));
                      setPeringatan(null);
                      setKonfirmasiKumpul(false);
                    }}
                    placeholder="Tulis jawaban Anda..."
                    rows={5}
                    className="w-full rounded-xl border border-mulberry-700/15 bg-cream-100 px-4 py-3 text-sm outline-none transition focus:border-mulberry-700 focus:ring-4 focus:ring-mulberry-700/10"
                  />
                )}
              </section>

              {peringatan && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900"
                >
                  {peringatan}
                </div>
              )}

              <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-stretch gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => lompatKeSoal(Math.max(soalAktif - 1, 0))}
                  disabled={soalAktif === 0}
                  className="rounded-xl border border-mulberry-700/20 bg-white px-3 py-3 text-sm font-bold text-mulberry-700 transition hover:bg-mulberry-700/5 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Sebelumnya
                </button>
                <button
                  type="button"
                  onClick={() => toggleRagu(s._id)}
                  aria-pressed={!!ragu[s._id]}
                  className={`rounded-xl border px-3 py-3 text-sm font-bold transition sm:px-5 ${
                    ragu[s._id]
                      ? "border-amber-400 bg-amber-400 text-amber-950 shadow-sm hover:bg-amber-300"
                      : "border-amber-400/70 bg-white text-amber-700 hover:bg-amber-50"
                  }`}
                >
                  Ragu-ragu
                </button>
                {terakhir ? (
                  <button
                    type="button"
                    onClick={cobaKumpulkan}
                    disabled={submitting}
                    className="rounded-xl bg-gold-500 px-3 py-3 text-sm font-bold text-[#3B0A1A] shadow-sm transition hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting
                      ? "Mengumpulkan..."
                      : konfirmasiKumpul
                        ? "Tetap Kumpulkan"
                        : "Kumpulkan"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={keSoalBerikutnya}
                    className="rounded-xl bg-gold-500 px-3 py-3 text-sm font-bold text-[#3B0A1A] shadow-sm transition hover:bg-gold-400"
                  >
                    Berikutnya
                  </button>
                )}
              </div>
            </>
          );
        })()}
      </main>
    </LayarPenuh>
  );
}