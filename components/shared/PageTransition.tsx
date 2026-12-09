"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/*
 * PageTransition — transisi ringan di setiap ganti halaman (CSS saja).
 * Key = pathname, jadi animasi clip-path reveal (0.4 detik) jalan lagi
 * setiap kali halaman berganti. Hormat prefers-reduced-motion
 * (lihat globals.css: animasi dimatikan total kalau user memintanya).
 * Tidak menambah fitur / rute baru.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  return (
    <div key={pathname} className="page-reveal mx-auto w-full max-w-[1200px]">
      {children}
    </div>
  );
}
