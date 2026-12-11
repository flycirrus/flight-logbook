import { prisma } from "@/lib/prisma";
import { CATEGORY_LABELS } from "@/lib/aircraft-categories";

export async function GET() {
  const flights = await prisma.flightEntry.findMany({
    include: { aircraft: true },
  });

  const summary = {
    totalFlights: flights.length,
    totalTime: 0,
    picTime: 0,
    copilotTime: 0,
    dualTime: 0,
    instructorTime: 0,
    multiPilotTime: 0,
    nightTime: 0,
    ifrTime: 0,
    takeoffsDay: 0,
    takeoffsNight: 0,
    landingsDay: 0,
    landingsNight: 0,

    byCategory: {} as Record<string, { label: string; totalTime: number; picTime: number; dualTime: number; copilotTime: number; instructorTime: number; flights: number }>,
    byAircraftType: {} as Record<string, { totalTime: number; flights: number; category: string }>,
    byRegistration: {} as Record<string, { model: string; totalTime: number; flights: number; category: string }>,
  };

  for (const cat of ["SEP", "MEP", "JET", "SIM"] as const) {
    summary.byCategory[cat] = {
      label: CATEGORY_LABELS[cat],
      totalTime: 0,
      picTime: 0,
      dualTime: 0,
      copilotTime: 0,
      instructorTime: 0,
      flights: 0,
    };
  }

  for (const flight of flights) {
    summary.totalTime += flight.totalFlightTime;
    summary.picTime += flight.picTime;
    summary.copilotTime += flight.copilotTime;
    summary.dualTime += flight.dualTime;
    summary.instructorTime += flight.instructorTime;
    summary.multiPilotTime += flight.multiPilotTime;
    summary.nightTime += flight.condNight;
    summary.ifrTime += flight.condIFR;
    summary.takeoffsDay += flight.takeoffsDay;
    summary.takeoffsNight += flight.takeoffsNight;
    summary.landingsDay += flight.landingsDay;
    summary.landingsNight += flight.landingsNight;

    const cat = flight.aircraft.category as keyof typeof CATEGORY_LABELS;
    if (summary.byCategory[cat]) {
      summary.byCategory[cat].totalTime += flight.totalFlightTime;
      summary.byCategory[cat].picTime += flight.picTime;
      summary.byCategory[cat].dualTime += flight.dualTime;
      summary.byCategory[cat].copilotTime += flight.copilotTime;
      summary.byCategory[cat].instructorTime += flight.instructorTime;
      summary.byCategory[cat].flights += 1;
    }

    const model = flight.aircraft.model;
    if (!summary.byAircraftType[model]) {
      summary.byAircraftType[model] = { totalTime: 0, flights: 0, category: flight.aircraft.category };
    }
    summary.byAircraftType[model].totalTime += flight.totalFlightTime;
    summary.byAircraftType[model].flights += 1;

    const reg = flight.aircraft.registration || model;
    if (!summary.byRegistration[reg]) {
      summary.byRegistration[reg] = { model, totalTime: 0, flights: 0, category: flight.aircraft.category };
    }
    summary.byRegistration[reg].totalTime += flight.totalFlightTime;
    summary.byRegistration[reg].flights += 1;
  }

  return Response.json(summary);
}
