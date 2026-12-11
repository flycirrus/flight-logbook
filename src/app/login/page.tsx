"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { Plane } from "lucide-react";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-center shadow-xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800">
          <Plane className="text-sky-400" size={28} />
        </div>
        <h1 className="text-xl font-bold">Flight Logbook</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Privates Fluglogbuch. Bitte mit dem freigeschalteten Google-Konto anmelden.
        </p>

        <button
          onClick={() => {
            setLoading(true);
            signIn("google", { callbackUrl: "/" });
          }}
          disabled={loading}
          className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-white px-4 py-3 font-medium text-zinc-900 transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.46 14.97.5 12 .5A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 4.75 12 4.75z"
            />
          </svg>
          {loading ? "Weiterleiten…" : "Mit Google anmelden"}
        </button>

        <p className="mt-5 text-xs text-zinc-600">
          Zugriff nur für freigeschaltete Konten.
        </p>
      </div>
    </div>
  );
}
