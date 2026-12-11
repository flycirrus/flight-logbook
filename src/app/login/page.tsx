"use client";

import { signIn } from "next-auth/react";
import { useEffect, useState } from "react";
import { Plane } from "lucide-react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Fehler aus der URL lesen (NextAuth leitet bei falschem Login auf /login?error=… zurück)
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("error")) setError("Benutzername oder Passwort falsch.");
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    // redirectTo = echte Weiterleitung durch NextAuth -> Session-Cookie ist danach sicher gesetzt.
    await signIn("credentials", { username, password, redirectTo: "/" });
    setLoading(false);
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 shadow-xl"
      >
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800">
            <Plane className="text-sky-400" size={28} />
          </div>
          <h1 className="text-xl font-bold">Flight Logbook</h1>
          <p className="mt-2 text-sm text-zinc-400">
            Privates Fluglogbuch. Bitte anmelden.
          </p>
        </div>

        <label className="mb-1 block text-xs font-medium text-zinc-400">
          Benutzer
        </label>
        <input
          type="text"
          autoCapitalize="none"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="mb-4 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-sky-500"
          required
        />

        <label className="mb-1 block text-xs font-medium text-zinc-400">
          Passwort
        </label>
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-4 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-sky-500"
          required
        />

        {error && (
          <p className="mb-4 rounded-lg bg-red-950/60 px-3 py-2 text-sm text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-sky-500 px-4 py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Anmelden…" : "Anmelden"}
        </button>
      </form>
    </div>
  );
}
