"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

/*
 * Gerbang landing -> login.
 *
 * Animasi lama (silinder berputar) diganti atas permintaan user:
 * saat tombol "Masuk" diklik, tombol emas itu sendiri yang membesar
 * sampai memenuhi layar sambil berubah warna dari emas (#C9A227)
 * menjadi burgundy gelap (#5E091F) — warna latar halaman login —
 * sehingga perpindahan halaman terasa menyatu. Teks tombol memudar
 * di awal animasi, konten hero ikut memudar dan sedikit mengecil.
 *
 * prefers-reduced-motion: langsung pindah tanpa animasi.
 */

type OverlayRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

const DURATION_MS = 720;

export default function CylinderGate() {
  const router = useRouter();
  const [expanding, setExpanding] = useState(false);
  const [overlay, setOverlay] = useState<OverlayRect | null>(null);
  const expandingRef = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<number | null>(null);

  // Siapkan halaman login sejak awal supaya perpindahannya mulus.
  useEffect(() => {
    router.prefetch("/login");
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, [router]);

  // Jalankan animasi membesar begitu overlay terpasang di posisi tombol.
  useEffect(() => {
    if (!overlay || !overlayRef.current) return;
    const el = overlayRef.current;
    const animation = el.animate(
      [
        {
          top: `${overlay.top}px`,
          left: `${overlay.left}px`,
          width: `${overlay.width}px`,
          height: `${overlay.height}px`,
          borderRadius: "999px",
          backgroundColor: "#C9A227",
        },
        {
          offset: 0.55,
          borderRadius: "48px",
          backgroundColor: "#8F1030",
        },
        {
          top: "0px",
          left: "0px",
          width: "100vw",
          height: "100dvh",
          borderRadius: "0px",
          backgroundColor: "#5E091F",
        },
      ],
      {
        duration: DURATION_MS,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      },
    );
    return () => animation.cancel();
  }, [overlay]);

  function goToLogin() {
    if (expandingRef.current) return;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !buttonRef.current) {
      router.push("/login");
      return;
    }
    expandingRef.current = true;
    const rect = buttonRef.current.getBoundingClientRect();
    setOverlay({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
    });
    setExpanding(true);
    timeoutRef.current = window.setTimeout(
      () => router.push("/login"),
      DURATION_MS,
    );
  }

  return (
    <>
      <div
        className={`flex min-h-[440px] w-full max-w-md flex-col items-center justify-center p-6 text-center text-white transition duration-500 ease-out motion-reduce:transition-none sm:min-h-[400px] ${
          expanding ? "scale-[0.98] opacity-0" : "scale-100 opacity-100"
        }`}
        aria-hidden={expanding}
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
          ref={buttonRef}
          type="button"
          onClick={goToLogin}
          onMouseEnter={() => router.prefetch("/login")}
          onFocus={() => router.prefetch("/login")}
          disabled={expanding}
          tabIndex={expanding ? -1 : 0}
          aria-busy={expanding}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-gold-500 px-8 py-3.5 text-base font-bold text-[#3B0A1A] shadow-md transition hover:bg-gold-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70 disabled:cursor-wait sm:w-auto"
        >
          Masuk ke Portal Pembelajaran
        </button>
      </div>

      {overlay && (
        <div
          ref={overlayRef}
          aria-hidden="true"
          className="pointer-events-none fixed z-50 flex items-center justify-center overflow-hidden bg-gold-500"
          style={{
            top: overlay.top,
            left: overlay.left,
            width: overlay.width,
            height: overlay.height,
            borderRadius: 999,
          }}
        >
          <span className="gate-label-fade whitespace-nowrap text-base font-bold text-[#3B0A1A]">
            Masuk ke Portal Pembelajaran
          </span>
        </div>
      )}
    </>
  );
}
