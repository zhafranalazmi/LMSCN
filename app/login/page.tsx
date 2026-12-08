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

      router.push(`/dashboard/${role}`);
    } catch {
      setError("Tidak dapat menghubungi layanan login. Periksa koneksi lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center bg-mulberry-800 px-4 py-8">
      <p className="mb-6 text-center font-display text-sm font-bold tracking-wide text-white/80">
        SMK Citra Negara
      </p>

      <form
        onSubmit={handleSubmit}
        aria-busy={loading}
        className="w-full max-w-sm rounded-2xl border border-mulberry-700/10 bg-cream-50 p-6 shadow-lg sm:p-8"
      >
        <h1 className="mb-1 font-display text-2xl font-bold text-mulberry-800">
          Masuk
        </h1>
        <p className="mb-6 text-sm text-ink/60">Portal Pembelajaran · SMK Citra Negara</p>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg bg-red-50 text-red-700 text-sm px-3 py-2"
          >
            {error}
          </div>
        )}

        <label className="mb-1 block text-sm font-medium text-ink" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mb-4 w-full rounded-lg border border-ink/15 bg-white px-3 py-3 text-ink placeholder:text-ink/40 focus:border-mulberry-700 focus:outline-none focus:ring-2 focus:ring-mulberry-700/20"
          placeholder="nama@citranegara.sch.id"
        />

        <label className="mb-1 block text-sm font-medium text-ink" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-6 w-full rounded-lg border border-ink/15 bg-white px-3 py-3 text-ink placeholder:text-ink/40 focus:border-mulberry-700 focus:outline-none focus:ring-2 focus:ring-mulberry-700/20"
          placeholder="••••••••"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-gold-500 py-3 font-bold text-[#3B0A1A] transition hover:bg-gold-400 disabled:opacity-60"
        >
          {loading ? "Memproses..." : "Masuk"}
        </button>

        <p className="mt-5 text-center text-xs text-ink/50">
          Lupa password? Hubungi pengelola sekolah.
        </p>
      </form>

      <p className="mt-6 text-xs text-white/60">
        &copy; {new Date().getFullYear()} SMK Citra Negara
      </p>
    </main>
  );
}
