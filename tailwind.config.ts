import type { Config } from "tailwindcss";

/*
 * Palet redesign 2026-12-09 — HANYA 3 WARNA UTAMA, bukan pastel:
 * - Burgundy pekat  #7A0C28 (utama, sidebar, hero, teks gelap)
 * - Putih           #FFFFFF (satu-satunya warna latar / kartu)
 * - Emas            #C9A227 (HANYA untuk tombol CTA utama)
 * Warna lain hanya sebagai pemanis kecil (titik/ikon/label status):
 * biru #3B82F6, hijau #22C55E, oranye #F59E0B, merah #EF4444.
 * Tidak ada krem / pastel sebagai latar.
 */
const burgundyPalette = {
  50: "#F9EEF1",
  100: "#F3E2E7",
  200: "#E5C3CD",
  300: "#C98FA2",
  400: "#A85A74",
  500: "#8F1030",
  600: "#7A0C28", // Burgundy utama
  700: "#7A0C28", // Primary (dulu #9F1239)
  800: "#5E091F", // Burgundy gelap (sidebar)
  900: "#4A0716", // Burgundy paling gelap (teks gelap)
};

// Emas — HANYA untuk tombol CTA utama (1-2 per layar), bukan warna tema umum.
const goldPalette = {
  100: "#FBF3D5",
  200: "#F3E2A0",
  300: "#E7C86B",
  400: "#D4AF37",
  500: "#C9A227",
  600: "#B8961F",
  700: "#96781A",
  800: "#6E5712",
  900: "#4A3A0C",
};

// Putih — SATU-SATUNYA warna kedua (secondary), menggantikan krem.
// Token "cream" dipertahankan namanya supaya class lama tetap jalan,
// tapi nilainya sekarang putih, bukan krem pastel.
const whitePalette = {
  50: "#FFFFFF",
  100: "#FFFFFF",
  200: "#FFFFFF",
  300: "#FFFFFF",
  400: "#FFFFFF",
};

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        mulberry: burgundyPalette,
        burgundy: burgundyPalette,
        navy: burgundyPalette,
        gold: goldPalette,
        cream: whitePalette,
        stoneCanvas: "#FFFFFF",
        stoneCard: "#FFFFFF",
        stoneBorder: "#E5D8DC",
        stoneMuted: "#8A6A72",
        ink: "#4A0716",
        // Pemanis kecil saja (titik/ikon/label status), bukan warna utama.
        accent: {
          blue: "#3B82F6",
          green: "#22C55E",
          orange: "#F59E0B",
          red: "#EF4444",
        },
      },
      fontFamily: {
        display: ["'Plus Jakarta Sans'", "'Space Grotesk'", "sans-serif"],
        body: ["'Plus Jakarta Sans'", "'Inter'", "sans-serif"],
      },
      keyframes: {
        // Clip-path reveal — kartu muncul dari garis tipis lalu mengembang.
        "clip-reveal": {
          "0%": { clipPath: "inset(0 0 100% 0)", opacity: "0" },
          "100%": { clipPath: "inset(0 0 0% 0)", opacity: "1" },
        },
        // Object stack momentum — kartu menumpuk masuk dari bawah.
        "stack-in": {
          "0%": { transform: "translateY(14px) scale(0.98)", opacity: "0" },
          "100%": { transform: "translateY(0) scale(1)", opacity: "1" },
        },
        // Cylinder carousel — panel berputar seperti silinder (0.6 detik).
        "cylinder-spin": {
          "0%": { transform: "rotateY(0deg)" },
          "100%": { transform: "rotateY(-120deg)" },
        },
        "cylinder-spin-back": {
          "0%": { transform: "rotateY(0deg)" },
          "100%": { transform: "rotateY(120deg)" },
        },
      },
      animation: {
        "clip-reveal": "clip-reveal 0.4s cubic-bezier(0.22, 1, 0.36, 1) both",
        "stack-in": "stack-in 0.4s cubic-bezier(0.22, 1, 0.36, 1) both",
        "cylinder-spin": "cylinder-spin 0.6s cubic-bezier(0.22, 1, 0.36, 1) both",
        "cylinder-spin-back": "cylinder-spin-back 0.6s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
