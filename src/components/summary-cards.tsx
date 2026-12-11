"use client";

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

function Card({ title, value, subtitle }: { title: string; value: string; subtitle?: string }) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-4">
      <p className="text-xs text-zinc-500 uppercase tracking-wide">{title}</p>
      <p className="mt-1 text-2xl font-bold text-white">{value}</p>
      {subtitle && <p className="mt-0.5 text-sm text-zinc-400">{subtitle}</p>}
    </div>
  );
}

export default function SummaryCards({ data }: { data: SummaryData }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="mb-3 text-lg font-semibold text-white">Gesamtübersicht</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <Card title="Total Flight Time" value={minutesToHHMM(data.totalTime)} subtitle={`${data.totalFlights} Flüge`} />
          <Card title="PIC Time" value={minutesToHHMM(data.picTime)} />
          <Card title="Co-Pilot (SIC)" value={minutesToHHMM(data.copilotTime)} />
          <Card title="Multi-Pilot" value={minutesToHHMM(data.multiPilotTime)} />
          <Card title="Dual" value={minutesToHHMM(data.dualTime)} />
          <Card title="Instructor" value={minutesToHHMM(data.instructorTime)} />
          <Card title="Night" value={minutesToHHMM(data.nightTime)} />
          <Card title="IFR" value={minutesToHHMM(data.ifrTime)} />
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-white">Nach Kategorie (Flugerfahrung)</h2>
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full text-sm">
            <thead className="border-b border-zinc-800 bg-zinc-900">
              <tr>
                <th className="px-4 py-2 text-left text-zinc-400">Kategorie</th>
                <th className="px-4 py-2 text-right text-zinc-400">Total</th>
                <th className="px-4 py-2 text-right text-zinc-400">PIC</th>
                <th className="px-4 py-2 text-right text-zinc-400">Dual</th>
                <th className="px-4 py-2 text-right text-zinc-400">Co-Pilot</th>
                <th className="px-4 py-2 text-right text-zinc-400">Instr.</th>
                <th className="px-4 py-2 text-right text-zinc-400">Flüge</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(data.byCategory)
                .filter(([, cat]) => cat.totalTime > 0)
                .map(([key, cat]) => (
                  <tr key={key} className="border-b border-zinc-800/50">
                    <td className="px-4 py-2 text-white font-medium">{cat.label}</td>
                    <td className="px-4 py-2 text-right text-zinc-300">{minutesToHHMM(cat.totalTime)}</td>
                    <td className="px-4 py-2 text-right text-emerald-400 font-medium">{cat.picTime > 0 ? minutesToHHMM(cat.picTime) : "–"}</td>
                    <td className="px-4 py-2 text-right text-sky-400">{cat.dualTime > 0 ? minutesToHHMM(cat.dualTime) : "–"}</td>
                    <td className="px-4 py-2 text-right text-amber-400">{cat.copilotTime > 0 ? minutesToHHMM(cat.copilotTime) : "–"}</td>
                    <td className="px-4 py-2 text-right text-violet-400">{cat.instructorTime > 0 ? minutesToHHMM(cat.instructorTime) : "–"}</td>
                    <td className="px-4 py-2 text-right text-zinc-400">{cat.flights}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-white">Takeoffs & Landings</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Card title="Takeoffs Day" value={String(data.takeoffsDay)} />
          <Card title="Takeoffs Night" value={String(data.takeoffsNight)} />
          <Card title="Landings Day" value={String(data.landingsDay)} />
          <Card title="Landings Night" value={String(data.landingsNight)} />
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-white">Nach Flugzeugtyp</h2>
        <div className="overflow-x-auto rounded-lg border border-zinc-800">
          <table className="w-full text-sm">
            <thead className="border-b border-zinc-800 bg-zinc-900">
              <tr>
                <th className="px-4 py-2 text-left text-zinc-400">Typ</th>
                <th className="px-4 py-2 text-left text-zinc-400">Kat</th>
                <th className="px-4 py-2 text-right text-zinc-400">Stunden</th>
                <th className="px-4 py-2 text-right text-zinc-400">Flüge</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(data.byAircraftType)
                .sort(([, a], [, b]) => b.totalTime - a.totalTime)
                .map(([model, info]) => (
                  <tr key={model} className="border-b border-zinc-800/50">
                    <td className="px-4 py-2 text-white">{model}</td>
                    <td className="px-4 py-2">
                      <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs text-zinc-300">{info.category}</span>
                    </td>
                    <td className="px-4 py-2 text-right text-zinc-300">{minutesToHHMM(info.totalTime)}</td>
                    <td className="px-4 py-2 text-right text-zinc-400">{info.flights}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {data.byRegistration && (
        <div>
          <h2 className="mb-3 text-lg font-semibold text-white">Nach Flugzeugmuster (Registrierung)</h2>
          <div className="overflow-x-auto rounded-lg border border-zinc-800">
            <table className="w-full text-sm">
              <thead className="border-b border-zinc-800 bg-zinc-900">
                <tr>
                  <th className="px-4 py-2 text-left text-zinc-400">Registrierung</th>
                  <th className="px-4 py-2 text-left text-zinc-400">Typ</th>
                  <th className="px-4 py-2 text-left text-zinc-400">Kat</th>
                  <th className="px-4 py-2 text-right text-zinc-400">Stunden</th>
                  <th className="px-4 py-2 text-right text-zinc-400">Flüge</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(data.byRegistration)
                  .sort(([, a], [, b]) => b.totalTime - a.totalTime)
                  .map(([reg, info]) => (
                    <tr key={reg} className="border-b border-zinc-800/50">
                      <td className="px-4 py-2 font-mono text-white">{reg}</td>
                      <td className="px-4 py-2 text-zinc-300">{info.model}</td>
                      <td className="px-4 py-2">
                        <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs text-zinc-300">{info.category}</span>
                      </td>
                      <td className="px-4 py-2 text-right text-zinc-300">{minutesToHHMM(info.totalTime)}</td>
                      <td className="px-4 py-2 text-right text-zinc-400">{info.flights}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
