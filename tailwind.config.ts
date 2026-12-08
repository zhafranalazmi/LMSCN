import type { Config } from "tailwindcss";

const mulberryPalette = {
  50: "#FAF3F5",
  100: "#F5E6E9",
  200: "#EDCFD6",
  300: "#DEAAB7",
  400: "#CB7B90",
  500: "#B6516D",
  600: "#A33756",
  700: "#9F1239", // Primary Mulberry Wine / Burgundy
  800: "#881337", // Deep Wine / Burgundy gelap
  900: "#70142D",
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

// Krem hangat / ivory — SATU-SATUNYA warna kedua (secondary).
const creamPalette = {
  50: "#FFFDF8",
  100: "#FBF7F0",
  200: "#F5EDDE",
  300: "#EFE3CC",
  400: "#E3D3B3",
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
        mulberry: mulberryPalette,
        burgundy: mulberryPalette,
        navy: mulberryPalette,
        gold: goldPalette,
        cream: creamPalette,
        stoneCanvas: "#FBF7F0",
        stoneCard: "#FFFFFF",
        stoneBorder: "#E8E2E4",
        stoneMuted: "#796E72",
        ink: "#272125",
      },
      fontFamily: {
        display: ["'Plus Jakarta Sans'", "'Space Grotesk'", "sans-serif"],
        body: ["'Plus Jakarta Sans'", "'Inter'", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
