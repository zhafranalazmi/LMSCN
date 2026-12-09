"use client";

import { useState, FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // Transisi Cylinder Carousel: putar ke dashboard saat login berhasil,
  // putar balik saat kembali ke landing. CSS saja, 0.6 detik.
  const [leaving, setLeaving] = useState(false);
  const [goingBack, setGoingBack] = useState(false);

  function navigateWithCylinder(href: string, back = false) {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      router.push(href);
      return;
    }
    if (back) setGoingBack(true);
    else setLeaving(true);
    window.setTimeout(() => router.push(href), 600);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Email atau password salah");
        return;
      }

      const sessionRes = await fetch("/api/auth/session");
      if (!sessionRes.ok) {
        throw new Error("Sesi login tidak dapat dimuat");
      }

      const session = await sessionRes.json();
      const role = session?.user?.role;
      if (
        !["superadmin", "admin", "guru", "siswa", "kepsek", "kurikulum"].includes(role)
      ) {
        throw new Error("Peran akun tidak ditemukan");
      }

      // Cylinder Carousel: putar 0.6 detik dulu, baru pindah ke dashboard.
      navigateWithCylinder(`/dashboard/${role}`);
    } catch {
      setError("Tidak dapat menghubungi layanan login. Periksa koneksi lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-reveal relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-burgundy-800 px-4 py-8">
      {/* Latar belakang form login — motif ombak seperti banner profil
          (garis putih + satu garis emas) dan lingkaran burgundy lembut
          di pojok, supaya tidak polos. Hanya dekorasi, form tetap sama. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-burgundy-700" />
        <div className="absolute -bottom-12 -left-14 h-40 w-40 rounded-full border border-gold-500/50" />
        <svg
          className="absolute inset-0 h-full w-full opacity-25"
          viewBox="0 0 400 520"
          preserveAspectRatio="none"
        >
          <path
            d="M-20 90C80 50 160 130 240 90S380 110 420 80"
            fill="none"
            stroke="white"
            strokeWidth="26"
            strokeLinecap="round"
          />
          <path
            d="M-10 180C90 140 170 220 250 170S370 190 430 160"
            fill="none"
            stroke="#C9A227"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path
            d="M-20 430C80 390 160 470 240 430S380 450 420 420"
            fill="none"
            stroke="white"
            strokeWidth="22"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <p className="relative z-10 mb-6 text-center font-display text-sm font-bold tracking-wide text-white/80">
        SMK Citra Negara
      </p>

      <div className="cylinder-scene relative z-10 w-full max-w-sm">
        <form
          onSubmit={handleSubmit}
          aria-busy={loading}
          className={`w-full rounded-2xl border border-burgundy-700/15 bg-white p-6 shadow-lg sm:p-8 ${leaving ? "cylinder-spin" : ""} ${goingBack ? "cylinder-spin-back" : ""}`}
        >
          <h1 className="mb-1 font-display text-2xl font-bold text-burgundy-700">
            Masuk
          </h1>
          <p className="mb-6 text-sm text-burgundy-900/60">Portal Pembelajaran · SMK Citra Negara</p>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <label className="mb-1 block text-sm font-medium text-burgundy-900" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-4 w-full rounded-lg border border-burgundy-700/20 bg-white px-3 py-3 text-burgundy-900 placeholder:text-burgundy-900/40 focus:border-burgundy-700 focus:outline-none focus:ring-2 focus:ring-burgundy-700/20"
            placeholder="nama@citranegara.sch.id"
          />

          <label className="mb-1 block text-sm font-medium text-burgundy-900" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-6 w-full rounded-lg border border-burgundy-700/20 bg-white px-3 py-3 text-burgundy-900 placeholder:text-burgundy-900/40 focus:border-burgundy-700 focus:outline-none focus:ring-2 focus:ring-burgundy-700/20"
            placeholder="••••••••"
          />

          <button
            type="submit"
            disabled={loading || leaving}
            className="min-h-12 w-full rounded-full bg-gold-500 py-3.5 text-base font-bold text-[#3B0A1A] transition hover:bg-gold-400 disabled:opacity-60"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>

          <p className="mt-5 text-center text-xs text-burgundy-900/50">
            Lupa password? Hubungi pengelola sekolah.
          </p>
        </form>

        <button
          type="button"
          onClick={() => navigateWithCylinder("/", true)}
          className="mt-4 w-full text-center text-sm font-semibold text-white/80 transition hover:text-white"
        >
          ← Kembali ke Beranda
        </button>
      </div>

      <p className="relative z-10 mt-6 text-xs text-white/60">
        &copy; {new Date().getFullYear()} SMK Citra Negara
      </p>
    </main>
  );
}
