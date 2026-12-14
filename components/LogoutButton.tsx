"use client";

import { signOut } from "next-auth/react";

export default function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-mulberry-700 transition hover:bg-mulberry-700/5 hover:text-mulberry-900"
    >
      Keluar
    </button>
  );
}
