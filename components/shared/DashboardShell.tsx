"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import MobileNav, { type MobileNavItem } from "@/components/shared/MobileNav";
import PageTransition from "@/components/shared/PageTransition";
import PortalSwitcher from "@/components/shared/PortalSwitcher";
import ThemeToggle from "@/components/shared/ThemeToggle";
import { useSuperAdmin } from "@/components/shared/SuperAdminContext";

export default function DashboardShell({
  children,
  items,
  roleLabel,
  initials,
}: {
  children: ReactNode;
  items: MobileNavItem[];
  roleLabel: string;
  initials: string;
}) {
  const pathname = usePathname() ?? "";
  const isSuperAdmin = useSuperAdmin();
  const displayRole = isSuperAdmin && roleLabel !== "Super Admin" ? `Super Admin · ${roleLabel}` : roleLabel;
  const displayInitials = isSuperAdmin ? "SA" : initials;
  const rootHref = items.find((item) => item.label === "Ringkasan")?.href ?? items[0]?.href;
  const navigationItems = items.filter((item) => item.href !== "/login");
  const isActive = (href: string) =>
    href === rootHref ? pathname === href : pathname.startsWith(href);

  return (
    <div className="dash min-h-screen bg-white dark:bg-[#1A1417] text-burgundy-900 dark:text-[#F5EAEB] transition-colors duration-150">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-gold-500 focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:text-[#3B0A1A] focus:shadow-lg"
      >
        Lewati ke konten utama
      </a>
      {/* Desktop Sidebar: burgundy pekat (#7A0C28 family). Mobile: bottom nav + hamburger (MobileNav). */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-burgundy-900 bg-burgundy-800 dark:bg-[#21191D] md:flex transition-colors duration-150">
        <div className="flex items-center gap-3 border-b border-white/10 dark:border-[#38272E] px-5 py-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 font-display text-sm font-bold text-white shadow-xs">
            CN
          </div>
          <div>
            <p className="text-sm font-bold leading-tight text-white dark:text-[#FDF5F6]">SMK Citra Negara</p>
            <p className="text-xs text-white/60 dark:text-[#C5B6B9]">Portal Pembelajaran</p>
          </div>
        </div>

        <div className="px-5 pb-1 pt-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 dark:border-[#5C2B3C] bg-white/10 dark:bg-[#3B1E28] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-cream-100 dark:text-[#FFAEC0]">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-400 dark:bg-rose-400" />
            {displayRole}
          </span>
        </div>

        <PortalSwitcher />

        {/* Navigation Items (with matching elevated circular active badge mechanism) */}
        <nav aria-label={`Navigasi ${roleLabel}`} className="mt-2 flex-1 space-y-1.5 overflow-y-auto px-3">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group relative flex min-h-11 items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-semibold transition-colors duration-200 ${
                  active
                    ? "border border-white/10 dark:border-[#5C2B3C] bg-white/10 dark:bg-[#2C1E24] text-white dark:text-[#FDF5F6] shadow-xs translate-x-1"
                    : "text-white/70 dark:text-[#C5B6B9] hover:bg-white/10 dark:hover:bg-[#2C1E24]/60 hover:text-white dark:hover:text-[#FFF0F3]"
                }`}
              >
                {/* Elevated circular badge matching the mobile active mechanism */}
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
                    active
                      ? "border-2 border-gold-400/80 dark:border-[#FFAEC0]/70 bg-white/10 dark:bg-[#3B1E28] text-gold-300 dark:text-[#FFAEC0] shadow-xs scale-105"
                      : "text-white/60 dark:text-[#A8989C] group-hover:bg-white/10 dark:group-hover:bg-[#3B1E28] group-hover:text-white"
                  }`}
                >
                  {Icon && <Icon size={16} aria-hidden="true" />}
                </div>

                <span
                  className={`truncate transition-colors ${
                    active
                      ? "font-bold text-white dark:text-[#FDF5F6]"
                      : "font-medium"
                  }`}
                >
                  {item.label}
                </span>

                {active && (
                  <span
                    className="absolute right-2.5 h-1.5 w-1.5 rounded-full bg-gold-400 dark:bg-[#FFAEC0]"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 dark:border-[#38272E] px-3 py-3">
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-white/80 dark:text-[#C5B6B9] transition hover:bg-white/10 dark:hover:bg-[#3B1E28] hover:text-white dark:hover:text-[#FFAEC0]"
          >
            <LogOut size={17} aria-hidden="true" />
            Keluar
          </button>
        </div>
        <div className="border-t border-white/10 dark:border-[#38272E] px-5 py-3 text-[11px] font-medium text-white/60 dark:text-[#C5B6B9]">
          SMK Citra Negara · 2026
        </div>
      </aside>

      {/* Top Header */}
      <header className="fixed left-64 right-0 top-0 z-30 hidden h-16 items-center justify-between border-b border-burgundy-700/10 dark:border-[#38272E] bg-white dark:bg-[#21191D] px-6 md:flex transition-colors duration-150">
        <div className="text-sm font-medium text-[#796E72] dark:text-[#C5B6B9]">
          Tahun Ajaran 2026/2027 • <span className="font-semibold text-[#1C1917] dark:text-[#FDF5F6]">Semester Ganjil</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-mulberry-900 dark:text-[#FDF5F6]">Portal {displayRole}</span>
          <ThemeToggle />
          <div
            aria-hidden="true"
            title={`Akun ${displayRole}`}
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-mulberry-700 text-xs font-bold font-mono text-white shadow-xs"
          >
            {displayInitials}
          </div>
        </div>
      </header>

      {/* Mobile Top Header + Mobile Bottom Navigation Bar */}
      <MobileNav items={items} roleLabel={displayRole} initials={displayInitials} />

      {/* Content wrapper with safe bottom padding for Mobile Navigation Bar.
          PageTransition: clip-path reveal (0.4 detik) di setiap ganti halaman. */}
      <div id="konten-utama" tabIndex={-1} className="mx-auto w-full max-w-[1440px] px-3 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-3 outline-none sm:px-4 md:ml-64 md:w-auto md:px-6 md:pb-8 md:pt-20 lg:px-8">
        <PageTransition>{children}</PageTransition>
      </div>
    </div>
  );
}
