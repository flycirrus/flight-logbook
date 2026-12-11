"use client";

import { useEffect, useState } from "react";
import SummaryCards from "@/components/summary-cards";
import { minutesToHHMM } from "@/lib/utils";

interface SummaryData {
  totalFlights: number;
  totalTime: number;
  picTime: number;
  copilotTime: number;
  dualTime: number;
  instructorTime: number;
  multiPilotTime: number;
  nightTime: number;
  ifrTime: number;
  takeoffsDay: number;
  takeoffsNight: number;
  landingsDay: number;
  landingsNight: number;
  byCategory: Record<string, { label: string; totalTime: number; picTime: number; dualTime: number; copilotTime: number; instructorTime: number; flights: number }>;
  byAircraftType: Record<string, { totalTime: number; flights: number; category: string }>;
  byRegistration: Record<string, { model: string; totalTime: number; flights: number; category: string }>;
}

export default function SummaryPage() {
  const [data, setData] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/summary")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-zinc-500 py-10">Lade Summary...</p>;
  }

  if (!data || data.totalFlights === 0) {
    return (
      <div className="py-20 text-center">
        <p className="text-zinc-400">Keine Flugdaten vorhanden.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Stunden-Summary</h1>
        <button
          onClick={() => {
            const text = generateExportText(data);
            navigator.clipboard.writeText(text);
          }}
          className="rounded-md bg-zinc-800 px-4 py-2 text-sm text-white hover:bg-zinc-700"
        >
          Kopieren (Bewerbung)
        </button>
      </div>

      <SummaryCards data={data} />

      <div className="mt-8 rounded-lg border border-zinc-800 bg-zinc-950 p-4">
        <h2 className="mb-3 text-lg font-semibold">Export (Textformat)</h2>
        <pre className="whitespace-pre-wrap text-sm text-zinc-300 font-mono">
          {generateExportText(data)}
        </pre>
      </div>
    </div>
  );
}

function generateExportText(data: SummaryData): string {
  const lines = [
    "=== FLIGHT HOURS SUMMARY ===",
    "",
    `Total Flight Time:    ${minutesToHHMM(data.totalTime)}`,
    `Total Flights:        ${data.totalFlights}`,
    "",
    "--- By Role ---",
    `PIC Time:             ${minutesToHHMM(data.picTime)}`,
    `Co-Pilot (SIC):       ${minutesToHHMM(data.copilotTime)}`,
    `Dual:                 ${minutesToHHMM(data.dualTime)}`,
    `Instructor:           ${minutesToHHMM(data.instructorTime)}`,
    "",
    "--- By Category ---",
  ];

  for (const [key, cat] of Object.entries(data.byCategory)) {
    if (cat.totalTime > 0) {
      const parts = [`Total: ${minutesToHHMM(cat.totalTime)}`];
      if (cat.picTime > 0) parts.push(`PIC: ${minutesToHHMM(cat.picTime)}`);
      if (cat.dualTime > 0) parts.push(`Dual: ${minutesToHHMM(cat.dualTime)}`);
      if (cat.copilotTime > 0) parts.push(`Co-P: ${minutesToHHMM(cat.copilotTime)}`);
      if (cat.instructorTime > 0) parts.push(`Instr: ${minutesToHHMM(cat.instructorTime)}`);
      lines.push(`${key} (${cat.label}): ${parts.join(" | ")} (${cat.flights} flights)`);
    }
  }

  lines.push(
    "",
    "--- Conditions ---",
    `Multi-Pilot Time:     ${minutesToHHMM(data.multiPilotTime)}`,
    `Night Time:           ${minutesToHHMM(data.nightTime)}`,
    `IFR Time:             ${minutesToHHMM(data.ifrTime)}`,
    "",
    "--- Takeoffs & Landings ---",
    `Takeoffs Day:         ${data.takeoffsDay}`,
    `Takeoffs Night:       ${data.takeoffsNight}`,
    `Landings Day:         ${data.landingsDay}`,
    `Landings Night:       ${data.landingsNight}`,
  );

  return lines.join("\n");
}
