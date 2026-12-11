"use client";

import { useState } from "react";
import { Upload } from "lucide-react";

interface ImportResult {
  imported: number;
  skipped: number;
  errors: string[];
  totalSheets: number;
}

export default function ImportForm({ onComplete }: { onComplete?: () => void }) {
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    setUploading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/import", { method: "POST", body: formData });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Import fehlgeschlagen");
      }
      const data = await res.json();
      setResult(data);
      onComplete?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unbekannter Fehler");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleUpload} className="flex items-end gap-3">
        <div>
          <label className="mb-1 block text-sm text-zinc-400">
            Excel-Datei (.xlsm / .xlsx)
          </label>
          <input
            type="file"
            name="file"
            accept=".xlsm,.xlsx,.xls"
            required
            className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white file:mr-3 file:rounded file:border-0 file:bg-zinc-700 file:px-3 file:py-1 file:text-sm file:text-white"
          />
        </div>
        <button
          type="submit"
          disabled={uploading}
          className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
        >
          <Upload size={16} />
          {uploading ? "Importiere..." : "Importieren"}
        </button>
      </form>

      {result && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4">
          <p className="font-medium text-green-400">
            Import abgeschlossen
          </p>
          <div className="mt-2 space-y-1 text-sm text-zinc-300">
            <p>{result.imported} Flüge importiert</p>
            <p>{result.skipped} Zeilen übersprungen</p>
            <p>{result.totalSheets} Seiten verarbeitet</p>
          </div>
          {result.errors.length > 0 && (
            <div className="mt-3">
              <p className="text-sm font-medium text-amber-400">Fehler:</p>
              <ul className="mt-1 space-y-0.5 text-xs text-zinc-400">
                {result.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-900/50 bg-red-950/30 p-4">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}
    </div>
  );
}
