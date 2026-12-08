"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

/*
 * CylinderGate — Cylinder Carousel (efek No. 9 dari reel @charles.unemployed)
 * untuk transisi Landing -> Login.
 *
 * 3 panel (Landing / Login / Dashboard) diputar seperti silinder dengan
 * CSS 3D rotateY, 0.6 detik, sekali per pindah halaman — tanpa library
 * baru, tanpa Three.js, tanpa gambar berat.
 *
 * Mobile: bisa di-swipe ke kiri untuk masuk (touch), tombol emas besar.
 * Desktop: klik tombol emas.
 * prefers-reduced-motion: langsung pindah tanpa putaran.
 */
export default function CylinderGate() {
  const router = useRouter();
  const [spinning, setSpinning] = useState(false);
  const touchX = useRef<number | null>(null);

  function goToLogin() {
    if (spinning) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      router.push("/login");
      return;
    }
    setSpinning(true);
    window.setTimeout(() => router.push("/login"), 600);
  }

  function onTouchStart(e: React.TouchEvent) {
    touchX.current = e.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (touchX.current === null) return;
    const delta = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
    touchX.current = null;
    // Swipe ke kiri = masuk ke login.
    if (delta < -50) goToLogin();
  }

  return (
    <div
      className="cylinder-scene w-full max-w-md"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div
        className={`cylinder mx-auto aspect-[4/5] w-full max-w-sm sm:aspect-[4/3] sm:max-w-md ${spinning ? "cylinder-spin" : ""}`}
        aria-live="polite"
      >
        {/* Panel 1 — Landing */}
        <div className="cylinder-face flex flex-col items-center justify-center bg-burgundy-700 p-6 text-center text-white shadow-xl [transform:rotateY(0deg)_translateZ(150px)] sm:[transform:rotateY(0deg)_translateZ(190px)]">
          <span className="mb-3 text-xs font-semibold uppercase tracking-widest text-gold-300">
            Portal Pembelajaran
          </span>
          <p className="font-display text-2xl font-bold leading-tight sm:text-3xl">
            Satu portal untuk seluruh proses belajar di Citra Negara
          </p>
          <p className="mt-3 max-w-xs text-sm text-white/80">
            Materi, tugas, asesmen, dan rekap nilai untuk siswa, guru, serta
            pengelola sekolah dalam satu portal.
          </p>
          <button
            type="button"
            onClick={goToLogin}
            disabled={spinning}
            className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold-500 px-8 py-3.5 text-base font-bold text-[#3B0A1A] shadow-md transition hover:bg-gold-400 disabled:opacity-70 sm:w-auto"
          >
            Masuk ke Portal Pembelajaran
          </button>
          <span className="mt-4 text-xs text-white/60">
            Geser ke kiri di hape untuk masuk
          </span>
        </div>

        {/* Panel 2 — Login (pratinjau, putar 120°) */}
        <div className="cylinder-face flex flex-col items-center justify-center border-2 border-burgundy-700 bg-white p-6 text-center text-burgundy-700 shadow-xl [transform:rotateY(120deg)_translateZ(150px)] sm:[transform:rotateY(120deg)_translateZ(190px)]">
          <p className="font-display text-2xl font-bold">Masuk</p>
          <p className="mt-2 text-sm text-burgundy-700/70">
            Portal Pembelajaran · SMK Citra Negara
          </p>
          <span className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold-500 px-8 py-3.5 text-base font-bold text-[#3B0A1A]">
            Masuk
          </span>
        </div>

        {/* Panel 3 — Dashboard (pratinjau, putar 240°) */}
        <div className="cylinder-face flex flex-col items-center justify-center bg-gold-500 p-6 text-center text-[#3B0A1A] shadow-xl [transform:rotateY(240deg)_translateZ(150px)] sm:[transform:rotateY(240deg)_translateZ(190px)]">
          <p className="font-display text-2xl font-bold">Dashboard</p>
          <p className="mt-2 text-sm font-semibold">
            Materi • Tugas • Asesmen • Nilai
          </p>
        </div>
      </div>
    </div>
  );
}
