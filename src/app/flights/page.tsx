"use client";

import { useEffect, useState, useCallback } from "react";
import FlightTable from "@/components/flight-table";
import Link from "next/link";
import { Printer } from "lucide-react";

export default function FlightsPage() {
  const [flights, setFlights] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [logbookPage, setLogbookPage] = useState<string | null>(null);
  const [logbookPages, setLogbookPages] = useState<number[]>([]);
  const [apiPage, setApiPage] = useState(1);
  const perPage = 50;
  const [initialized, setInitialized] = useState(false);

  const loadFlights = useCallback(() => {
    if (logbookPage === null) return;
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (logbookPage) params.set("logbookPage", logbookPage);
    params.set("page", String(apiPage));
    params.set("limit", String(perPage));

    fetch(`/api/flights?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setFlights(data.flights);
        setTotal(data.total);
        if (data.logbookPages) {
          setLogbookPages(data.logbookPages);
          if (!initialized && data.logbookPages.length > 0) {
            const lastPage = data.logbookPages[data.logbookPages.length - 1];
            setLogbookPage(String(lastPage));
            setInitialized(true);
          }
        }
      })
      .finally(() => setLoading(false));
  }, [search, category, logbookPage, apiPage, initialized]);

  useEffect(() => {
    if (logbookPage === null) {
      fetch("/api/flights?limit=1")
        .then((r) => r.json())
        .then((data) => {
          if (data.logbookPages?.length > 0) {
            const lastPage = data.logbookPages[data.logbookPages.length - 1];
            setLogbookPages(data.logbookPages);
            setLogbookPage(String(lastPage));
            setInitialized(true);
          } else {
            setLogbookPage("");
            setInitialized(true);
          }
        });
    }
  }, [logbookPage]);

  useEffect(() => {
    loadFlights();
  }, [loadFlights]);

  useEffect(() => {
    setApiPage(1);
  }, [search, category, logbookPage]);

  const totalPages = Math.ceil(total / perPage);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Flüge</h1>
        {logbookPage && (
          <Link
            href={`/print?page=${logbookPage}`}
            className="flex items-center gap-1.5 rounded-md bg-zinc-800 px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-700"
          >
            <Printer size={14} />
            Seite {logbookPage} drucken
          </Link>
        )}
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="text"
          placeholder="Suche (Ort, Registrierung, PIC...)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-blue-500 focus:outline-none"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
        >
          <option value="">Alle Kategorien</option>
          <option value="SEP">SEP</option>
          <option value="MEP">MEP</option>
          <option value="JET">JET</option>
          <option value="SIM">SIM</option>
        </select>
        <select
          value={logbookPage || ""}
          onChange={(e) => setLogbookPage(e.target.value)}
          className="rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
        >
          <option value="">Alle Seiten</option>
          {logbookPages.map((p) => (
            <option key={p} value={p}>
              Seite {p}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-zinc-500">Lade Flüge...</p>
      ) : (
        <>
          <FlightTable flights={flights} total={total} onRefresh={loadFlights} />

          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-center gap-2">
              <button
                onClick={() => setApiPage((p) => Math.max(1, p - 1))}
                disabled={apiPage <= 1}
                className="rounded-md bg-zinc-800 px-3 py-1.5 text-sm text-white hover:bg-zinc-700 disabled:opacity-30"
              >
                Zurück
              </button>
              <span className="text-sm text-zinc-400">
                Seite {apiPage} von {totalPages}
              </span>
              <button
                onClick={() => setApiPage((p) => Math.min(totalPages, p + 1))}
                disabled={apiPage >= totalPages}
                className="rounded-md bg-zinc-800 px-3 py-1.5 text-sm text-white hover:bg-zinc-700 disabled:opacity-30"
              >
                Weiter
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
