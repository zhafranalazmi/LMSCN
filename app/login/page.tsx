"use client";

import { useState, FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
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
        identifier,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("NIS/NIP atau password salah");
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

      <p className="relative z-10 mb-6 text-center font-display text-sm font-extrabold tracking-wide text-white/90">
        SMK Citra Negara
      </p>

      <div className="cylinder-scene relative z-10 w-full max-w-sm">
        <form
          onSubmit={handleSubmit}
          aria-busy={loading}
          className={`w-full rounded-3xl border border-white/40 bg-white p-6 shadow-2xl shadow-burgundy-900/30 sm:p-8 ${leaving ? "cylinder-spin" : ""} ${goingBack ? "cylinder-spin-back" : ""}`}
        >
          <h1 className="mb-1 font-display text-2xl font-bold text-burgundy-700">
            Masuk
          </h1>
          <p className="mb-6 text-sm leading-relaxed text-burgundy-900/75">Portal Pembelajaran · SMK Citra Negara</p>

          {error && (
            <div
              id="login-error"
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium leading-relaxed text-red-800"
            >
              {error}
            </div>
          )}

          <label className="mb-1 block text-sm font-medium text-burgundy-900" htmlFor="identifier">
            NIS / NIP
          </label>
          <input
            id="identifier"
            name="identifier"
            type="text"
            autoComplete="username"
            inputMode="numeric"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "login-error" : undefined}
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="mb-4 min-h-12 w-full rounded-xl border border-burgundy-700/25 bg-white px-3.5 py-3 text-base text-burgundy-900 shadow-sm transition placeholder:text-burgundy-900/45 hover:border-burgundy-700/40 focus:border-burgundy-700 focus:outline-none focus:ring-4 focus:ring-burgundy-700/15"
            placeholder="Masukkan NIS (siswa) atau NIP (guru)"
          />
          <p className="-mt-2 mb-4 text-xs font-medium text-burgundy-900/60">
            Siswa masuk memakai NIS, guru memakai NIP. Admin, kepsek, dan kurikulum tetap memakai email.
          </p>

          <label className="mb-1 block text-sm font-medium text-burgundy-900" htmlFor="password">
            Password
          </label>
          <div className="relative mb-6">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "login-error" : undefined}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="min-h-12 w-full rounded-xl border border-burgundy-700/25 bg-white py-3 pl-3.5 pr-12 text-base text-burgundy-900 shadow-sm transition placeholder:text-burgundy-900/45 hover:border-burgundy-700/40 focus:border-burgundy-700 focus:outline-none focus:ring-4 focus:ring-burgundy-700/15"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              aria-pressed={showPassword}
              className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-burgundy-900/65 transition hover:bg-burgundy-700/5 hover:text-burgundy-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-burgundy-700/40"
            >
              {showPassword ? (
                <EyeOff size={20} aria-hidden="true" />
              ) : (
                <Eye size={20} aria-hidden="true" />
              )}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading || leaving}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gold-500 px-5 py-3.5 text-base font-extrabold text-[#3B0A1A] shadow-sm transition hover:bg-gold-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-500/40 active:scale-[0.99] disabled:cursor-wait disabled:opacity-70 motion-reduce:transform-none"
          >
            {loading && (
              <LoaderCircle size={19} aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
            )}
            {loading ? "Memproses..." : "Masuk"}
          </button>

          <p className="mt-5 text-center text-xs font-medium text-burgundy-900/70">
            Lupa password? Hubungi pengelola sekolah.
          </p>
        </form>

        <button
          type="button"
          onClick={() => navigateWithCylinder("/", true)}
          className="mt-3 flex min-h-11 w-full items-center justify-center rounded-full text-center text-sm font-semibold text-white/85 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          ← Kembali ke Beranda
        </button>
      </div>

      <p className="relative z-10 mt-6 text-xs font-medium text-white/80">
        &copy; {new Date().getFullYear()} SMK Citra Negara
      </p>
    </main>
  );
}
