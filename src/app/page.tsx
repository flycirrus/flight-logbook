"use client";

import { useEffect, useState } from "react";
import SummaryCards from "@/components/summary-cards";

export default function DashboardPage() {
  const [data, setData] = useState<null | Record<string, unknown>>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/summary")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-zinc-500">Lade Dashboard...</p>
      </div>
    );
  }

  if (!data || (data as { totalFlights?: number }).totalFlights === 0) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-2xl font-bold">Flight Logbook</h1>
        <p className="mt-2 text-zinc-400">
          Noch keine Flüge vorhanden. Importiere deine Logbook.xlsm unter &quot;Import&quot;.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      <SummaryCards data={data as any} />
    </div>
  );
}
