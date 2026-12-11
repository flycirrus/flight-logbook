"use client";

import { useState } from "react";
import { minutesToHHMM } from "@/lib/utils";
import { Trash2 } from "lucide-react";

interface Flight {
  id: string;
  flightNumber: number;
  date: string;
  page: number | null;
  rowOnPage: number | null;
  depPlace: string;
  arrPlace: string;
  totalFlightTime: number;
  picTime: number;
  copilotTime: number;
  picName: string | null;
  aircraft: {
    model: string;
    registration: string | null;
    category: string;
  };
}

export default function FlightTable({
  flights,
  total,
  onRefresh,
}: {
  flights: Flight[];
  total: number;
  onRefresh: () => void;
}) {
  const [deleting, setDeleting] = useState<string | null>(null);

  async function handleDelete(id: string) {
    if (!confirm("Flug wirklich löschen?")) return;
    setDeleting(id);
    await fetch(`/api/flights/${id}`, { method: "DELETE" });
    setDeleting(null);
    onRefresh();
  }

  return (
    <div>
      <p className="mb-2 text-sm text-zinc-500">{total} Flüge gesamt</p>
      <div className="overflow-x-auto rounded-lg border border-zinc-800">
        <table className="w-full text-sm">
          <thead className="border-b border-zinc-800 bg-zinc-900">
            <tr>
              <th className="px-3 py-2 text-right text-zinc-400">#</th>
              <th className="px-3 py-2 text-left text-zinc-400">Pg</th>
              <th className="px-3 py-2 text-left text-zinc-400">Datum</th>
              <th className="px-3 py-2 text-left text-zinc-400">Von</th>
              <th className="px-3 py-2 text-left text-zinc-400">Nach</th>
              <th className="px-3 py-2 text-left text-zinc-400">Typ</th>
              <th className="px-3 py-2 text-left text-zinc-400">Reg</th>
              <th className="px-3 py-2 text-left text-zinc-400">Kat</th>
              <th className="px-3 py-2 text-right text-zinc-400">Total</th>
              <th className="px-3 py-2 text-right text-zinc-400">PIC</th>
              <th className="px-3 py-2 text-right text-zinc-400">SIC</th>
              <th className="px-3 py-2 text-left text-zinc-400">PIC Name</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {flights.map((f) => (
              <tr key={f.id} className="border-b border-zinc-800/50 hover:bg-zinc-900/50">
                <td className="px-3 py-2 text-right text-zinc-500 font-mono text-xs">{f.flightNumber}</td>
                <td className="px-3 py-2 text-zinc-400 text-xs">{f.page || "-"}</td>
                <td className="px-3 py-2 text-white whitespace-nowrap">
                  {new Date(f.date).toLocaleDateString("de-DE")}
                </td>
                <td className="px-3 py-2 text-zinc-300">{f.depPlace}</td>
                <td className="px-3 py-2 text-zinc-300">{f.arrPlace}</td>
                <td className="px-3 py-2 text-zinc-300">{f.aircraft.model}</td>
                <td className="px-3 py-2 text-zinc-400">{f.aircraft.registration || "-"}</td>
                <td className="px-3 py-2">
                  <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs text-zinc-300">
                    {f.aircraft.category}
                  </span>
                </td>
                <td className="px-3 py-2 text-right text-white font-mono">
                  {minutesToHHMM(f.totalFlightTime)}
                </td>
                <td className="px-3 py-2 text-right text-zinc-300 font-mono">
                  {f.picTime > 0 ? minutesToHHMM(f.picTime) : "-"}
                </td>
                <td className="px-3 py-2 text-right text-zinc-300 font-mono">
                  {f.copilotTime > 0 ? minutesToHHMM(f.copilotTime) : "-"}
                </td>
                <td className="px-3 py-2 text-zinc-400">{f.picName || "-"}</td>
                <td className="px-3 py-2">
                  <button
                    onClick={() => handleDelete(f.id)}
                    disabled={deleting === f.id}
                    className="text-zinc-600 hover:text-red-400 transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
