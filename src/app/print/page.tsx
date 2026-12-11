"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";

interface Flight {
  flightNumber: number;
  date: string;
  page: number | null;
  rowOnPage: number | null;
  depPlace: string;
  arrPlace: string;
  totalFlightTime: number;
  multiPilotTime: number;
  picTime: number;
  copilotTime: number;
  dualTime: number;
  instructorTime: number;
  takeoffsDay: number;
  takeoffsNight: number;
  landingsDay: number;
  landingsNight: number;
  condNight: number;
  condIFR: number;
  singleEngine: boolean;
  multiEngine: boolean;
  picName: string | null;
  comment: string | null;
  aircraft: {
    model: string;
    registration: string | null;
    category: string;
  };
}

interface Totals {
  totalFlightTime: number;
  multiPilotTime: number;
  picTime: number;
  copilotTime: number;
  dualTime: number;
  instructorTime: number;
  takeoffsDay: number;
  takeoffsNight: number;
  landingsDay: number;
  landingsNight: number;
  condNight: number;
  condIFR: number;
  seTime: number;
  meTime: number;
}

const EMPTY_TOTALS: Totals = {
  totalFlightTime: 0, multiPilotTime: 0, picTime: 0, copilotTime: 0,
  dualTime: 0, instructorTime: 0, takeoffsDay: 0, takeoffsNight: 0,
  landingsDay: 0, landingsNight: 0, condNight: 0, condIFR: 0,
  seTime: 0, meTime: 0,
};

function addTotals(a: Totals, b: Totals): Totals {
  return {
    totalFlightTime: a.totalFlightTime + b.totalFlightTime,
    multiPilotTime: a.multiPilotTime + b.multiPilotTime,
    picTime: a.picTime + b.picTime,
    copilotTime: a.copilotTime + b.copilotTime,
    dualTime: a.dualTime + b.dualTime,
    instructorTime: a.instructorTime + b.instructorTime,
    takeoffsDay: a.takeoffsDay + b.takeoffsDay,
    takeoffsNight: a.takeoffsNight + b.takeoffsNight,
    landingsDay: a.landingsDay + b.landingsDay,
    landingsNight: a.landingsNight + b.landingsNight,
    condNight: a.condNight + b.condNight,
    condIFR: a.condIFR + b.condIFR,
    seTime: a.seTime + b.seTime,
    meTime: a.meTime + b.meTime,
  };
}

function flightToTotals(f: Flight): Totals {
  return {
    totalFlightTime: f.totalFlightTime,
    multiPilotTime: f.multiPilotTime,
    picTime: f.picTime,
    copilotTime: f.copilotTime,
    dualTime: f.dualTime,
    instructorTime: f.instructorTime,
    takeoffsDay: f.takeoffsDay,
    takeoffsNight: f.takeoffsNight,
    landingsDay: f.landingsDay,
    landingsNight: f.landingsNight,
    condNight: f.condNight,
    condIFR: f.condIFR,
    seTime: f.singleEngine ? f.totalFlightTime : 0,
    meTime: f.multiEngine ? f.totalFlightTime : 0,
  };
}

function fmt(minutes: number): string {
  if (minutes === 0) return "";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}:${String(m).padStart(2, "0")}`;
}

function fmtAlways(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}:${String(m).padStart(2, "0")}`;
}

function num(v: number): string {
  return v > 0 ? String(v) : "";
}

function TotalsRow({ label, totals, bold }: { label: string; totals: Totals; bold?: boolean }) {
  const cls = bold ? "font-bold bg-zinc-100" : "bg-zinc-50";
  return (
    <tr className={cls}>
      <td colSpan={2} className="px-2 py-1 text-left text-[8px] uppercase">{label}</td>
      <td colSpan={4}></td>
      <td></td>
      <td></td>
      <td className="px-1 py-1 text-center">{fmtAlways(totals.seTime)}</td>
      <td className="px-1 py-1 text-center">{fmtAlways(totals.meTime)}</td>
      <td className="px-1 py-1 text-center">{fmtAlways(totals.totalFlightTime)}</td>
      <td className="px-1 py-1 text-center">{fmtAlways(totals.multiPilotTime)}</td>
      <td></td>
      <td className="px-1 py-1 text-center">{num(totals.takeoffsDay)}</td>
      <td className="px-1 py-1 text-center">{num(totals.takeoffsNight)}</td>
      <td className="px-1 py-1 text-center">{num(totals.landingsDay)}</td>
      <td className="px-1 py-1 text-center">{num(totals.landingsNight)}</td>
      <td className="px-1 py-1 text-center">{fmtAlways(totals.condNight)}</td>
      <td className="px-1 py-1 text-center">{fmtAlways(totals.condIFR)}</td>
      <td className="px-1 py-1 text-center">{fmtAlways(totals.picTime)}</td>
      <td className="px-1 py-1 text-center">{fmtAlways(totals.copilotTime)}</td>
      <td className="px-1 py-1 text-center">{fmtAlways(totals.dualTime)}</td>
      <td className="px-1 py-1 text-center">{fmtAlways(totals.instructorTime)}</td>
      <td></td>
    </tr>
  );
}

function PrintContent() {
  const searchParams = useSearchParams();
  const pageParam = searchParams.get("page");
  const fromPage = searchParams.get("from");
  const toPage = searchParams.get("to");

  const [allFlights, setAllFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [availablePages, setAvailablePages] = useState<number[]>([]);

  // Controls (before print)
  const [selectedFrom, setSelectedFrom] = useState(pageParam || fromPage || "");
  const [selectedTo, setSelectedTo] = useState(pageParam || toPage || "");
  const [showControls, setShowControls] = useState(!pageParam && !fromPage);

  useEffect(() => {
    fetch("/api/flights?limit=10000")
      .then((r) => r.json())
      .then((data) => {
        const flights = (data.flights as Flight[]).sort(
          (a, b) => a.flightNumber - b.flightNumber
        );
        setAllFlights(flights);
        const pages = [...new Set(flights.map((f) => f.page).filter((p): p is number => p !== null))].sort((a, b) => a - b);
        setAvailablePages(pages);
        if (!selectedFrom && pages.length > 0) setSelectedFrom(String(pages[pages.length - 1]));
        if (!selectedTo && pages.length > 0) setSelectedTo(String(pages[pages.length - 1]));
      })
      .finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <p style={{ padding: 20 }}>Lade Flugdaten...</p>;

  const from = parseInt(selectedFrom) || 1;
  const to = parseInt(selectedTo) || availablePages[availablePages.length - 1] || 1;

  // Group all flights by page
  const flightsByPage = new Map<number, Flight[]>();
  for (const f of allFlights) {
    const p = f.page || 0;
    if (!flightsByPage.has(p)) flightsByPage.set(p, []);
    flightsByPage.get(p)!.push(f);
  }

  // Calculate cumulative totals for each page
  const pageTotals = new Map<number, Totals>();
  const cumulativeBefore = new Map<number, Totals>();
  let runningTotal = { ...EMPTY_TOTALS };

  for (const pageNum of availablePages) {
    cumulativeBefore.set(pageNum, { ...runningTotal });
    const pageFlights = flightsByPage.get(pageNum) || [];
    const thisPageTotal = pageFlights.reduce(
      (acc, f) => addTotals(acc, flightToTotals(f)),
      { ...EMPTY_TOTALS }
    );
    pageTotals.set(pageNum, thisPageTotal);
    runningTotal = addTotals(runningTotal, thisPageTotal);
  }

  const pagesToPrint = availablePages.filter((p) => p >= from && p <= to);

  return (
    <div>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-page { page-break-after: always; }
          .print-page:last-child { page-break-after: auto; }
          body { margin: 0; padding: 0; }
        }
        .logbook-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 8.5px;
          font-family: 'Courier New', Consolas, monospace;
          color: #000;
        }
        .logbook-table th, .logbook-table td {
          border: 1px solid #444;
          padding: 1px 3px;
          text-align: center;
          white-space: nowrap;
        }
        .logbook-table th {
          background: #e8e8e8;
          font-size: 6.5px;
          font-weight: bold;
          text-transform: uppercase;
        }
        .logbook-table td { height: 16px; }
        .logbook-table .left { text-align: left; }
        .page-title {
          font-size: 10px;
          font-weight: bold;
          font-family: Arial, sans-serif;
          margin-bottom: 3px;
          color: #000;
        }
        .print-page {
          padding: 8mm;
          background: white;
          color: black;
        }
        @media screen {
          .print-page {
            max-width: 297mm;
            margin: 10px auto;
            box-shadow: 0 1px 4px rgba(0,0,0,0.2);
          }
        }
      `}</style>

      <div className="no-print" style={{ padding: 16, background: "#1a1a2e", color: "#fff", marginBottom: 10 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
          <label style={{ fontSize: 13 }}>
            Von Seite:
            <select
              value={selectedFrom}
              onChange={(e) => { setSelectedFrom(e.target.value); if (parseInt(e.target.value) > parseInt(selectedTo)) setSelectedTo(e.target.value); }}
              style={{ marginLeft: 6, padding: "4px 8px", background: "#333", color: "#fff", border: "1px solid #555", borderRadius: 4 }}
            >
              {availablePages.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </label>
          <label style={{ fontSize: 13 }}>
            Bis Seite:
            <select
              value={selectedTo}
              onChange={(e) => setSelectedTo(e.target.value)}
              style={{ marginLeft: 6, padding: "4px 8px", background: "#333", color: "#fff", border: "1px solid #555", borderRadius: 4 }}
            >
              {availablePages.filter((p) => p >= parseInt(selectedFrom)).map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </label>
          <button
            onClick={() => window.print()}
            style={{ padding: "6px 20px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", fontWeight: "bold" }}
          >
            Drucken / PDF speichern
          </button>
          <span style={{ fontSize: 11, color: "#aaa" }}>
            {pagesToPrint.length} Seite(n), {pagesToPrint.reduce((s, p) => s + (flightsByPage.get(p)?.length || 0), 0)} Flüge
            &nbsp;|&nbsp; Tipp: Im Druckdialog &quot;Als PDF speichern&quot; wählen
          </span>
        </div>
      </div>

      {pagesToPrint.map((pageNum) => {
        const pageFlights = flightsByPage.get(pageNum) || [];
        const prevTotals = cumulativeBefore.get(pageNum) || { ...EMPTY_TOTALS };
        const thisPageTotals = pageTotals.get(pageNum) || { ...EMPTY_TOTALS };
        const cumulativeTotal = addTotals(prevTotals, thisPageTotals);

        return (
          <div key={pageNum} className="print-page">
            <div className="page-title">PAGE {pageNum}</div>
            <table className="logbook-table">
              <thead>
                <tr>
                  <th rowSpan={2}>#</th>
                  <th rowSpan={2}>Date</th>
                  <th colSpan={2}>Departure</th>
                  <th colSpan={2}>Arrival</th>
                  <th colSpan={2}>Aircraft</th>
                  <th colSpan={2}>SP Time</th>
                  <th rowSpan={2}>Total<br/>Time</th>
                  <th rowSpan={2}>Multi<br/>Pilot</th>
                  <th rowSpan={2}>PIC<br/>Name</th>
                  <th colSpan={2}>Take-off</th>
                  <th colSpan={2}>Landing</th>
                  <th colSpan={2}>Cond.</th>
                  <th colSpan={4}>Pilot Function Time</th>
                  <th rowSpan={2}>Rmk</th>
                </tr>
                <tr>
                  <th>Place</th>
                  <th>Time</th>
                  <th>Place</th>
                  <th>Time</th>
                  <th>Type</th>
                  <th>Reg</th>
                  <th>SE</th>
                  <th>ME</th>
                  <th>Day</th>
                  <th>Ngt</th>
                  <th>Day</th>
                  <th>Ngt</th>
                  <th>Ngt</th>
                  <th>IFR</th>
                  <th>PIC</th>
                  <th>COP</th>
                  <th>DUAL</th>
                  <th>INST</th>
                </tr>
              </thead>
              <tbody>
                <TotalsRow label="Total previous pages" totals={prevTotals} />

                {pageFlights.map((f) => (
                  <tr key={f.flightNumber}>
                    <td>{f.flightNumber}</td>
                    <td style={{ fontSize: "7.5px" }}>{new Date(f.date).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit" })}</td>
                    <td className="left">{f.depPlace}</td>
                    <td></td>
                    <td className="left">{f.arrPlace}</td>
                    <td></td>
                    <td>{f.aircraft.model}</td>
                    <td style={{ fontSize: "7px" }}>{f.aircraft.registration || ""}</td>
                    <td>{f.singleEngine ? fmt(f.totalFlightTime) : ""}</td>
                    <td>{f.multiEngine ? fmt(f.totalFlightTime) : ""}</td>
                    <td><b>{fmt(f.totalFlightTime)}</b></td>
                    <td>{fmt(f.multiPilotTime)}</td>
                    <td className="left" style={{ fontSize: "7px" }}>{f.picName || ""}</td>
                    <td>{num(f.takeoffsDay)}</td>
                    <td>{num(f.takeoffsNight)}</td>
                    <td>{num(f.landingsDay)}</td>
                    <td>{num(f.landingsNight)}</td>
                    <td>{fmt(f.condNight)}</td>
                    <td>{fmt(f.condIFR)}</td>
                    <td>{fmt(f.picTime)}</td>
                    <td>{fmt(f.copilotTime)}</td>
                    <td>{fmt(f.dualTime)}</td>
                    <td>{fmt(f.instructorTime)}</td>
                    <td className="left" style={{ fontSize: "7px" }}>{f.comment || ""}</td>
                  </tr>
                ))}

                <TotalsRow label="Total this page" totals={thisPageTotals} />
                <TotalsRow label="Total time" totals={cumulativeTotal} bold />
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}

export default function PrintPage() {
  return (
    <Suspense fallback={<p style={{ padding: 20 }}>Lade...</p>}>
      <PrintContent />
    </Suspense>
  );
}
