"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function FlightForm() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const form = e.currentTarget;
    const fd = new FormData(form);

    function timeToMinutes(val: string | null): number {
      if (!val) return 0;
      const [h, m] = val.split(":").map(Number);
      return (h || 0) * 60 + (m || 0);
    }

    const body = {
      date: fd.get("date"),
      depPlace: fd.get("depPlace"),
      arrPlace: fd.get("arrPlace"),
      aircraftModel: fd.get("aircraftModel"),
      aircraftRegistration: fd.get("aircraftRegistration"),
      totalFlightTime: timeToMinutes(fd.get("totalFlightTime") as string),
      multiPilotTime: timeToMinutes(fd.get("multiPilotTime") as string),
      picTime: timeToMinutes(fd.get("picTime") as string),
      copilotTime: timeToMinutes(fd.get("copilotTime") as string),
      dualTime: timeToMinutes(fd.get("dualTime") as string),
      instructorTime: timeToMinutes(fd.get("instructorTime") as string),
      takeoffsDay: parseInt(fd.get("takeoffsDay") as string) || 0,
      takeoffsNight: parseInt(fd.get("takeoffsNight") as string) || 0,
      landingsDay: parseInt(fd.get("landingsDay") as string) || 0,
      landingsNight: parseInt(fd.get("landingsNight") as string) || 0,
      condNight: timeToMinutes(fd.get("condNight") as string),
      condIFR: timeToMinutes(fd.get("condIFR") as string),
      picName: fd.get("picName"),
      comment: fd.get("comment"),
    };

    try {
      const res = await fetch("/api/flights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Fehler beim Speichern");
      router.push("/flights");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Fehler");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-600 focus:border-blue-500 focus:outline-none";
  const labelClass = "mb-1 block text-xs text-zinc-500 uppercase tracking-wide";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass}>Datum</label>
          <input type="date" name="date" required className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Von (ICAO)</label>
          <input type="text" name="depPlace" required placeholder="EDDF" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Nach (ICAO)</label>
          <input type="text" name="arrPlace" required placeholder="EDDM" className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass}>Flugzeugtyp</label>
          <input type="text" name="aircraftModel" required placeholder="C525" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Registrierung</label>
          <input type="text" name="aircraftRegistration" placeholder="D-IABC" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>PIC Name</label>
          <input type="text" name="picName" placeholder="Name" className={inputClass} />
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium text-zinc-300">Flugzeiten (HH:MM)</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <label className={labelClass}>Total</label>
            <input type="text" name="totalFlightTime" placeholder="1:30" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Multi-Pilot</label>
            <input type="text" name="multiPilotTime" placeholder="0:00" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>PIC</label>
            <input type="text" name="picTime" placeholder="0:00" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Co-Pilot</label>
            <input type="text" name="copilotTime" placeholder="0:00" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Dual</label>
            <input type="text" name="dualTime" placeholder="0:00" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Instructor</label>
            <input type="text" name="instructorTime" placeholder="0:00" className={inputClass} />
          </div>
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium text-zinc-300">Starts & Landungen</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className={labelClass}>TO Day</label>
            <input type="number" name="takeoffsDay" defaultValue={0} min={0} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>TO Night</label>
            <input type="number" name="takeoffsNight" defaultValue={0} min={0} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>LDG Day</label>
            <input type="number" name="landingsDay" defaultValue={0} min={0} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>LDG Night</label>
            <input type="number" name="landingsNight" defaultValue={0} min={0} className={inputClass} />
          </div>
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-medium text-zinc-300">Bedingungen (HH:MM)</h3>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass}>Night</label>
            <input type="text" name="condNight" placeholder="0:00" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>IFR</label>
            <input type="text" name="condIFR" placeholder="0:00" className={inputClass} />
          </div>
        </div>
      </div>

      <div>
        <label className={labelClass}>Kommentar</label>
        <input type="text" name="comment" className={inputClass} />
      </div>

      {error && (
        <p className="text-sm text-red-400">{error}</p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="rounded-md bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-50"
      >
        {saving ? "Speichern..." : "Flug speichern"}
      </button>
    </form>
  );
}
