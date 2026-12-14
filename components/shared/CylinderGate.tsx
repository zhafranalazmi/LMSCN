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
      className={`cylinder-scene w-full max-w-md select-none ${
        dragging ? "cursor-grabbing" : "cursor-grab"
      }`}
      onPointerDown={onPointerDown}
    >
      <div
        className={`cylinder mx-auto h-[440px] w-full max-w-sm sm:h-[400px] sm:max-w-md ${
          spinning ? "cylinder-spin" : ""
        }`}
        aria-live="polite"
      >
        {/* Panel 1 — Landing (aktif): transparan, tanpa kotak — teks
            langsung di atas latar burgundy hero. */}
        <div
          className={`cylinder-face flex flex-col items-center justify-center bg-transparent p-6 text-center text-white [transform:rotateY(0deg)_translateZ(150px)] ${visibleFace}`}
          aria-hidden={spinning}
        >
          <span className="mb-3 text-xs font-semibold uppercase tracking-widest text-gold-300">
            Portal Pembelajaran
          </span>
          <h1 className="text-balance font-display text-[1.7rem] font-extrabold leading-tight tracking-tight sm:text-4xl">
            Satu portal untuk seluruh proses belajar di Citra Negara
          </h1>
          <p className="mt-3 max-w-sm text-pretty text-sm leading-relaxed text-white/85 sm:text-base">
            Materi, tugas, asesmen, dan rekap nilai untuk siswa, guru, serta
            pengelola sekolah dalam satu portal.
          </p>
          <button
            type="button"
            onClick={goToLogin}
            disabled={spinning}
            tabIndex={spinning ? -1 : 0}
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold-500 px-8 py-3.5 text-base font-bold text-[#3B0A1A] shadow-md transition hover:bg-gold-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70 disabled:cursor-wait disabled:opacity-70 sm:w-auto"
          >
            Masuk ke Portal Pembelajaran
          </button>
        </div>

        {/* Panel 2 — Login (pratinjau, putar 120°; hanya terlihat saat berputar masuk).
            Latarnya burgundy yang sama dengan hero supaya menyatu, bukan kotak putih. */}
        <div
          className={`cylinder-face flex flex-col items-center justify-center bg-burgundy-700 p-6 text-center text-white [transform:rotateY(120deg)_translateZ(150px)] ${
            spinning ? visibleFace : hiddenFace
          }`}
          aria-hidden={!spinning}
        >
          <p className="font-display text-2xl font-bold">Masuk</p>
          <p className="mt-2 text-sm text-white/80">
            Portal Pembelajaran · SMK Citra Negara
          </p>
          <span className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold-500 px-8 py-3.5 text-base font-bold text-[#3B0A1A]">
            Masuk
          </span>
        </div>

        {/* Panel 3 — Dashboard (selalu tersembunyi; sebelumnya bocor ke bawah kartu) */}
        <div
          className={`cylinder-face flex flex-col items-center justify-center bg-burgundy-700 p-6 text-center text-white [transform:rotateY(240deg)_translateZ(150px)] ${hiddenFace}`}
          aria-hidden="true"
        >
          <p className="font-display text-2xl font-bold">Dashboard</p>
          <p className="mt-2 text-sm font-semibold">
            Materi • Tugas • Asesmen • Nilai
          </p>
        </div>
      </div>
    </div>
  );
}
