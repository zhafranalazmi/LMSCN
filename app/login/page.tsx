"use client";

import { useEffect, useRef, useState, FormEvent } from "react";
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
  // Tombol Masuk (login berhasil) dan tombol Kembali ke Beranda sama-sama
  // membesar memenuhi layar sambil berubah warna, seperti tombol Masuk
  // di landing page.
  const [expanding, setExpanding] = useState(false);
  const [overlay, setOverlay] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
    label: string;
    dari: string;
    tengah: string;
    ke: string;
    labelClass: string;
  } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!overlay || !overlayRef.current) return;
    const animation = overlayRef.current.animate(
      [
        {
          top: `${overlay.top}px`,
          left: `${overlay.left}px`,
          width: `${overlay.width}px`,
          height: `${overlay.height}px`,
          borderRadius: "999px",
          backgroundColor: overlay.dari,
        },
        {
          offset: 0.55,
          borderRadius: "48px",
          backgroundColor: overlay.tengah,
        },
        {
          top: "0px",
          left: "0px",
          width: "100vw",
          height: "100dvh",
          borderRadius: "0px",
          backgroundColor: overlay.ke,
        },
      ],
      {
        duration: 720,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      },
    );
    return () => animation.cancel();
  }, [overlay]);

  function navigateWithCylinder(href: string, back = false) {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tombol = back ? backButtonRef.current : buttonRef.current;
    if (reduced || !tombol) {
      router.push(href);
      return;
    }
    const rect = tombol.getBoundingClientRect();
    setOverlay({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      label: back ? "\u2190 Kembali ke Beranda" : "Masuk",
      // Masuk: emas -> burgundy gelap. Kembali: kaca putih -> burgundy
      // landing (#7A0C28), supaya menyatu dengan halaman beranda.
      dari: back ? "rgba(255,255,255,0.14)" : "#C9A227",
      tengah: back ? "#8F1030" : "#8F1030",
      ke: back ? "#7A0C28" : "#5E091F",
      labelClass: back
        ? "text-sm font-semibold text-white"
        : "text-base font-extrabold text-[#3B0A1A]",
    });
    setExpanding(true);
    timeoutRef.current = window.setTimeout(() => router.push(href), 720);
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

      // Tombol Masuk membesar memenuhi layar, baru pindah ke dashboard.
      navigateWithCylinder(`/dashboard/${role}`);
    } catch {
      setError("Tidak dapat menghubungi layanan login. Periksa koneksi lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-reveal relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-burgundy-800 px-4 py-8">
      {/* Latar belakang sama seperti hero landing: pendaran emas/rose
          yang bergeser pelan, pola titik, cincin, dan chip jurusan
          melayang di layar lebar. Hanya dekorasi, form tetap sama. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="orb-drift absolute -left-32 -top-32 h-80 w-80 rounded-full bg-gold-500/25 blur-3xl" />
        <div className="orb-drift-lambat absolute -bottom-40 -right-24 h-96 w-96 rounded-full bg-rose-400/20 blur-3xl" />
        <div className="absolute left-1/2 top-10 h-64 w-64 -translate-x-1/2 rounded-full border border-white/10" />
        <div className="absolute left-1/2 top-10 h-96 w-96 -translate-x-1/2 rounded-full border border-gold-500/15" />
        <div
          className="absolute inset-0 opacity-[0.13]"
          style={{
            backgroundImage:
              "radial-gradient(circle, #ffffff 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
        <span
          style={{ "--chip-rotate": "-6deg", "--chip-i": 0 } as React.CSSProperties}
          className="chip-float absolute left-[8%] top-[22%] rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wide text-white/90 backdrop-blur"
        >
          PPLG
        </span>
        <span
          style={{ "--chip-rotate": "3deg", "--chip-i": 1 } as React.CSSProperties}
          className="chip-float absolute bottom-[26%] left-[12%] rounded-full border border-gold-500/40 bg-gold-500/15 px-4 py-1.5 text-xs font-bold tracking-wide text-gold-300 backdrop-blur"
        >
          DKV
        </span>
        <span
          style={{ "--chip-rotate": "6deg", "--chip-i": 2 } as React.CSSProperties}
          className="chip-float absolute right-[8%] top-[26%] rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold tracking-wide text-white/90 backdrop-blur"
        >
          TJKT
        </span>
        <span
          style={{ "--chip-rotate": "-3deg", "--chip-i": 3 } as React.CSSProperties}
          className="chip-float absolute bottom-[22%] right-[12%] rounded-full border border-gold-500/40 bg-gold-500/15 px-4 py-1.5 text-xs font-bold tracking-wide text-gold-300 backdrop-blur"
        >
          Perhotelan
        </span>
      </div>

      <p className="relative z-10 mb-6 text-center font-display text-sm font-extrabold tracking-wide text-white/90">
        SMK Citra Negara
      </p>

      <div className="cylinder-scene relative z-10 w-full max-w-sm">
        <form
          onSubmit={handleSubmit}
          aria-busy={loading}
          className={`stack-item w-full rounded-3xl border border-white/40 bg-white p-6 shadow-2xl shadow-burgundy-900/30 transition duration-500 ease-out motion-reduce:transition-none sm:p-8 ${expanding ? "scale-[0.98] opacity-0" : ""}}`}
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
            Siswa masuk memakai NIS, guru dan pegawai memakai NIP.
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
            ref={buttonRef}
            type="submit"
            disabled={loading || expanding}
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
          ref={backButtonRef}
          type="button"
          disabled={expanding}
          onClick={() => navigateWithCylinder("/", true)}
          className="mt-3 flex min-h-11 w-full items-center justify-center rounded-full text-center text-sm font-semibold text-white/85 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
        >
          ← Kembali ke Beranda
        </button>
      </div>

      <p className="relative z-10 mt-6 text-xs font-medium text-white/80">
        &copy; {new Date().getFullYear()} SMK Citra Negara
      </p>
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
          <span className={`gate-label-fade whitespace-nowrap ${overlay.labelClass}`}>
            {overlay.label}
          </span>
        </div>
      )}
    </main>
  );
}
