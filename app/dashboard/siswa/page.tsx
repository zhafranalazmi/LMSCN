"use client";

import { useEffect, useState } from "react";
import GreetingLine from "@/components/shared/GreetingLine";
import Link from "next/link";
import { BookOpen, ClipboardList, Clock, FileCheck2 } from "lucide-react";

interface TugasItem {
  _id: string;
  judul: string;
  deskripsi: string;
  mapel: string;
  deadline: string;
  sudahKumpul: boolean;
}

interface AsesmenItem {
  _id: string;
  sudahDikerjakan: boolean;
}

export default function SiswaDashboard() {
  const [tugasList, setTugasList] = useState<TugasItem[]>([]);
  const [materiCount, setMateriCount] = useState<number | null>(null);
  const [asesmenList, setAsesmenList] = useState<AsesmenItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    async function loadDashboardData() {
      try {
        const [tugasRes, materiRes, asesmenRes] = await Promise.allSettled([
          fetch("/api/siswa/tugas").then((r) => (r.ok ? r.json() : [])),
          fetch("/api/siswa/materi").then((r) => (r.ok ? r.json() : [])),
          fetch("/api/siswa/asesmen").then((r) => (r.ok ? r.json() : [])),
        ]);

        if (!alive) return;

        if (tugasRes.status === "fulfilled" && Array.isArray(tugasRes.value)) {
          setTugasList(tugasRes.value);
        }
        if (materiRes.status === "fulfilled" && Array.isArray(materiRes.value)) {
          setMateriCount(materiRes.value.length);
        }
        if (asesmenRes.status === "fulfilled" && Array.isArray(asesmenRes.value)) {
          setAsesmenList(asesmenRes.value);
        }
      } catch {
        // Fallback gracefully
      } finally {
        if (alive) setLoading(false);
      }
    }

    void loadDashboardData();

    return () => {
      alive = false;
    };
  }, []);

  // Filter tugas yang belum dikumpulkan dan urutkan berdasarkan deadline terdekat
  const pendingTasks = tugasList
    .filter((t) => !t.sudahKumpul)
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime());

  // Tugas mendesak (paling dekat tenggatnya)
  const urgentTask = pendingTasks.length > 0 ? pendingTasks[0] : null;

  // Asesmen yang belum dikerjakan
  const pendingAsesmen = asesmenList.filter((a) => !a.sudahDikerjakan);

  function formatDeadline(deadlineStr: string) {
    try {
      const date = new Date(deadlineStr);
      if (isNaN(date.getTime())) return deadlineStr;
      return (
        date.toLocaleDateString("id-ID", {
          weekday: "long",
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        }) + " WIB"
      );
    } catch {
      return deadlineStr;
    }
  }

  const menu = [
    {
      title: "Tugas",
      desc: "Lihat rincian tugas dan kumpulkan jawaban",
      icon: ClipboardList,
      href: "/dashboard/siswa/tugas",
      tag: loading
        ? "Memuat..."
        : pendingTasks.length > 0
        ? `${pendingTasks.length} belum kumpul`
        : tugasList.length > 0
        ? "Semua selesai"
        : "Belum ada tugas",
    },
    {
      title: "Materi",
      desc: "Unduh modul dokumen PDF dan video pelajaran",
      icon: BookOpen,
      href: "/dashboard/siswa/materi",
      tag: loading
        ? "Memuat..."
        : materiCount !== null
        ? `${materiCount} modul`
        : "Bank modul",
    },
    {
      title: "Asesmen CBT",
      desc: "Kerjakan kuis harian dan ujian daring terjadwal",
      icon: FileCheck2,
      href: "/dashboard/siswa/asesmen",
      tag: loading
        ? "Memuat..."
        : pendingAsesmen.length > 0
        ? `${pendingAsesmen.length} siap ujian`
        : asesmenList.length > 0
        ? "Semua selesai"
        : "Belum ada ujian",
    },
  ];

  return (
    <main className="min-h-full space-y-6">
      {/* Kepala halaman polos dengan hairline di bawahnya. */}
      <section className="page-head">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <GreetingLine />
            <h1 className="font-display text-2xl font-bold tracking-tight text-burgundy-900 sm:text-3xl">
              Ringkasan Belajar Siswa
            </h1>
            <p className="text-xs text-burgundy-900/60 sm:text-sm">
              Pantau tenggat tugas, unduh materi kejuruan, dan ikuti ujian daring terjadwal.
            </p>
          </div>
          <Link
            href="/dashboard/siswa/tugas"
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-lg bg-gold-500 px-5 py-3 text-sm font-bold text-[#3B0A1A] shadow-xs transition-colors hover:bg-gold-400"
          >
            Periksa Tugas
          </Link>
        </div>
      </section>

      {/* Tugas terdekat: sorotan band burgundy, satu-satunya sorotan
          di layar ini. Hanya tampil jika benar-benar ada tugas yang
          belum dikerjakan. */}
      {!loading && urgentTask && (
        <section className="spot" aria-label="Tugas terdekat">
          <Link href="/dashboard/siswa/tugas" className="stack-item block p-6 sm:p-7">
            <span className="gold-rule mb-4 block" aria-hidden="true" />
            <span className="flex items-start gap-4">
              <Clock
                size={28}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-gold-400"
              />
              <span className="min-w-0 flex-1">
                <span className="meta block">Tenggat terdekat</span>
                <span className="mt-1 block font-display text-xl font-bold text-white">
                  {urgentTask.judul}
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-white/85">
                  Batas pengumpulan: <strong>{formatDeadline(urgentTask.deadline)}</strong>
                </span>
              </span>
              <span className="meta hidden shrink-0 sm:block">{urgentTask.mapel}</span>
            </span>
          </Link>
        </section>
      )}

      {/* Menu sebagai daftar catatan. */}
      <section className="record-list" aria-label="Menu siswa">
        {menu.map((item, i) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              href={item.href}
              style={{ "--stack-i": i } as React.CSSProperties}
              className="stack-item record-row group"
            >
              <Icon
                size={20}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-burgundy-700 transition-colors group-hover:text-burgundy-800"
              />
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-base text-burgundy-900">
                  {item.title}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-burgundy-900/60">
                  {item.desc}
                </span>
              </span>
              <span className="meta shrink-0">{item.tag}</span>
            </Link>
          );
        })}
      </section>
    </main>
  );
}
