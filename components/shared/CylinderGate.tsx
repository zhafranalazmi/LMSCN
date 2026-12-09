"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

/*
 * CylinderGate — Cylinder Carousel (efek No. 9 dari reel @charles.unemployed)
 * untuk transisi Landing -> Login.
 *
 * 3 panel (Landing / Login / Dashboard) diputar seperti silinder dengan
 * CSS 3D rotateY, 0.6 detik, sekali per pindah halaman — tanpa library
 * baru, tanpa Three.js, tanpa gambar berat.
 *
 * Perbaikan tumpuk (2026-12-09): panel depan membesar ~1.2x karena
 * perspektif 3D (translateZ 150px) sehingga bocor ke bawah kartu dan
 * menutupi subteks di bawahnya. Yang diperbaiki:
 * - Hanya panel aktif yang terlihat: panel tidak aktif
 *   visibility:hidden + opacity:0 + pointer-events:none. Panel Dashboard
 *   tidak pernah ditampilkan di landing (itu yang bocor).
 * - Scene overflow:hidden dengan tinggi tetap (lihat globals.css).
 * - Drag mouse + swipe touch dalam satu handler pointer events
 *   (ambang -50px ke kiri); teks tidak terseleksi saat drag.
 *
 * Revisi landing transparan (2026-12-09): hero TIDAK boleh jadi kotak
 * di tengah. Semua panel transparan / sewarna latar hero (#7A0C28),
 * tanpa border, tanpa shadow, tanpa border-radius — teks duduk
 * langsung di atas latar burgundy hero. Panel Login saat berputar
 * memakai latar burgundy yang sama dengan hero supaya menyatu,
 * bukan kotak putih.
 *
 * Perbaikan posisi (2026-12-09): hero SATU kolom di tengah (dipilih
 * karena silinder tidak bisa dibuat terlihat tanpa kotak — panelnya
 * hanya teks). Panel di tengah, teks rata tengah, gap antar elemen
 * rata 20px (bukan 200px lalu 35px), tinggi silinder dipangkas dari
 * 440px ke 300px supaya tidak ada ruang kosong 160px di bawah tombol,
 * dan judul tidak yatim lagi: lebar kolom ~672px muat satu baris pada
 * 36px + text-balance. Tombol emas diperkecil dari ~415x75px jadi
 * tinggi 52px, padding 14px 28px, radius penuh — bukan balok.
 *
 * Mobile: swipe ke kiri (touch / pointer). Desktop: drag mouse ke kiri
 * atau klik tombol emas. prefers-reduced-motion: langsung pindah
 * tanpa putaran.
 */
export default function CylinderGate() {
  const router = useRouter();
  const [spinning, setSpinning] = useState(false);
  const [dragging, setDragging] = useState(false);
  const spinningRef = useRef(false);
  const pointerStartX = useRef<number | null>(null);
  const pointerId = useRef<number | null>(null);

  function goToLogin() {
    if (spinningRef.current) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      router.push("/login");
      return;
    }
    spinningRef.current = true;
    setSpinning(true);
    window.setTimeout(() => router.push("/login"), 600);
  }
  const goToLoginRef = useRef(goToLogin);
  goToLoginRef.current = goToLogin;

  function resetPointer() {
    pointerStartX.current = null;
    pointerId.current = null;
    setDragging(false);
  }

  // Pointer events: mouse drag + touch swipe dalam satu handler.
  // pointerdown dicatat di scene; pointerup didengar di window supaya
  // drag yang dilepas di luar kartu tetap selesai (tidak nyangkut).
  function onPointerDown(e: React.PointerEvent) {
    if (spinningRef.current || pointerId.current !== null) return;
    pointerId.current = e.pointerId;
    pointerStartX.current = e.clientX;
    setDragging(true);
  }

  useEffect(() => {
    function onWindowPointerUp(e: PointerEvent) {
      if (pointerId.current !== e.pointerId || pointerStartX.current === null)
        return;
      const delta = e.clientX - pointerStartX.current;
      resetPointer();
      // Drag / swipe ke kiri = masuk ke login.
      if (delta < -50) goToLoginRef.current();
    }
    function onWindowPointerCancel(e: PointerEvent) {
      if (pointerId.current !== e.pointerId) return;
      resetPointer();
    }
    window.addEventListener("pointerup", onWindowPointerUp);
    window.addEventListener("pointercancel", onWindowPointerCancel);
    return () => {
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("pointercancel", onWindowPointerCancel);
    };
  }, []);

  // Panel yang terlihat: saat diam hanya Landing. Saat berputar, panel
  // Login ikut terlihat karena sedang berputar masuk. Panel Dashboard
  // selalu tersembunyi — tidak pernah dipakai di landing.
  const hiddenFace = "invisible opacity-0 pointer-events-none";
  const visibleFace = "visible opacity-100";

  return (
    <div
      className={`cylinder-scene mx-auto w-full max-w-2xl select-none ${
        dragging ? "cursor-grabbing" : "cursor-grab"
      }`}
      onPointerDown={onPointerDown}
    >
      <div
        className={`cylinder mx-auto h-[460px] w-full sm:h-[440px] ${
          spinning ? "cylinder-spin" : ""
        }`}
        aria-live="polite"
      >
        {/* Panel 1 — Landing (aktif): transparan, tanpa kotak — teks
            langsung di atas latar burgundy hero, rata tengah. Layout
            hero tetap 1 kolom di tengah; yang ditambah di sini hanya
            isi supaya tidak sepi: garis emas di atas judul, jarak
            antar elemen dibuat bervariasi (bukan rata 20px), deret
            kecil isi portal di bawah tombol, dan penanda silinder
            yang menunjukkan ketiga panelnya. */}
        <div
          className={`cylinder-face flex flex-col items-center justify-center bg-transparent px-4 text-center text-white [transform:rotateY(0deg)_translateZ(150px)] ${visibleFace}`}
          aria-hidden={spinning}
        >
          <span className="gold-rule" aria-hidden="true" />
          <p className="mt-5 text-balance font-display text-3xl font-bold leading-tight sm:text-4xl">
            Satu portal, semua proses belajar
          </p>
          <p className="mt-4 max-w-md text-balance text-sm leading-relaxed text-white/80 sm:text-base">
            Materi, tugas, asesmen, dan nilai dalam satu portal.
          </p>
          <button
            type="button"
            onClick={goToLogin}
            disabled={spinning}
            className="mt-8 inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-gold-500 px-7 py-3 text-[15px] font-bold text-[#3B0A1A] shadow-md transition-colors hover:bg-gold-400 disabled:opacity-70 sm:w-auto"
          >
            Masuk ke Portal Pembelajaran
          </button>
          {/* Isi portal yang sudah ada, sebagai deret kecil dengan
              titik warna pemanis (bukan fitur baru). */}
          <p className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-semibold text-white/75">
            <span>
              <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-accent-blue" aria-hidden="true" />
              Materi
            </span>
            <span>
              <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-accent-green" aria-hidden="true" />
              Tugas
            </span>
            <span>
              <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-accent-orange" aria-hidden="true" />
              Asesmen
            </span>
            <span>
              <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-accent-red" aria-hidden="true" />
              Nilai
            </span>
          </p>
          {/* Penanda silinder: ketiga panelnya terlihat, panel aktif
              emas, sisanya putih redup. Bukan tombol, hanya penanda. */}
          <div className="mt-6 flex items-center gap-4 text-[11px] font-semibold text-white/50" aria-hidden="true">
            <span className="flex flex-col items-center gap-1.5">
              <span className="h-1 w-8 rounded-full bg-gold-500" />
              Landing
            </span>
            <span className="flex flex-col items-center gap-1.5">
              <span className="h-1 w-8 rounded-full bg-white/40" />
              Masuk
            </span>
            <span className="flex flex-col items-center gap-1.5">
              <span className="h-1 w-8 rounded-full bg-white/40" />
              Dashboard
            </span>
          </div>
          <a
            href="#peran"
            className="mt-5 text-xs font-semibold text-white/75 underline decoration-white/40 underline-offset-4 transition-colors hover:text-white"
          >
            Lihat peran di sekolah
          </a>
        </div>

        {/* Panel 2 — Login (pratinjau, putar 120°; hanya terlihat saat berputar masuk).
            Latarnya burgundy yang sama dengan hero supaya menyatu, bukan kotak putih. */}
        <div
          className={`cylinder-face flex flex-col items-center justify-center gap-5 bg-burgundy-700 px-4 text-center text-white [transform:rotateY(120deg)_translateZ(150px)] ${
            spinning ? visibleFace : hiddenFace
          }`}
          aria-hidden={!spinning}
        >
          <p className="font-display text-3xl font-bold">Masuk</p>
          <p className="text-sm text-white/80">
            Portal Pembelajaran SMK Citra Negara
          </p>
          <span className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-gold-500 px-7 py-3 text-[15px] font-bold text-[#3B0A1A]">
            Masuk
          </span>
        </div>

        {/* Panel 3 — Dashboard (selalu tersembunyi; sebelumnya bocor ke bawah kartu) */}
        <div
          className={`cylinder-face flex flex-col items-center justify-center gap-5 bg-burgundy-700 px-4 text-center text-white [transform:rotateY(240deg)_translateZ(150px)] ${hiddenFace}`}
          aria-hidden="true"
        >
          <p className="font-display text-3xl font-bold">Dashboard</p>
          <p className="text-sm font-semibold">
            Materi, tugas, asesmen, nilai
          </p>
        </div>
      </div>
    </div>
  );
}
