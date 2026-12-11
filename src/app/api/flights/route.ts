import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const logbookPage = searchParams.get("logbookPage");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "50");

  const where: Record<string, unknown> = {};

  if (category) {
    where.aircraft = { category };
  }

  if (logbookPage) {
    where.page = parseInt(logbookPage);
  }

  if (search) {
    where.OR = [
      { depPlace: { contains: search } },
      { arrPlace: { contains: search } },
      { picName: { contains: search } },
      { aircraft: { registration: { contains: search } } },
    ];
  }

  const [flights, total] = await Promise.all([
    prisma.flightEntry.findMany({
      where,
      include: { aircraft: true },
      orderBy: { flightNumber: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.flightEntry.count({ where }),
  ]);

  // Get list of all available logbook pages
  const allPages = await prisma.flightEntry.findMany({
    select: { page: true },
    distinct: ["page"],
    orderBy: { page: "asc" },
  });
  const logbookPages = allPages
    .map((p) => p.page)
    .filter((p): p is number => p !== null);

  return Response.json({ flights, total, page, limit, logbookPages });
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const {
    date, depPlace, depTime, arrPlace, arrTime,
    aircraftModel, aircraftRegistration, singleEngine, multiEngine,
    totalFlightTime, multiPilotTime, picTime, copilotTime,
    dualTime, instructorTime, takeoffsDay, takeoffsNight,
    landingsDay, landingsNight, condNight, condIFR,
    picName, comment,
  } = body;

  const lastFlight = await prisma.flightEntry.findFirst({
    orderBy: { flightNumber: "desc" },
  });
  const nextFlightNumber = (lastFlight?.flightNumber ?? 0) + 1;

  const { classifyAircraft } = await import("@/lib/aircraft-categories");
  const classification = classifyAircraft(aircraftModel || "");

  const aircraft = await prisma.aircraft.upsert({
    where: {
      model_registration: {
        model: aircraftModel,
        registration: aircraftRegistration || "",
      },
    },
    update: {},
    create: {
      model: aircraftModel,
      registration: aircraftRegistration || "",
      category: classification.category,
      engineType: classification.engineType,
      isMultiPilot: classification.isMultiPilot,
    },
  });

  const flight = await prisma.flightEntry.create({
    data: {
      flightNumber: nextFlightNumber,
      date: new Date(date),
      depPlace,
      depTime: depTime ? new Date(depTime) : null,
      arrPlace,
      arrTime: arrTime ? new Date(arrTime) : null,
      aircraftId: aircraft.id,
      singleEngine: singleEngine || false,
      multiEngine: multiEngine || false,
      totalFlightTime: totalFlightTime || 0,
      multiPilotTime: multiPilotTime || 0,
      picTime: picTime || 0,
      copilotTime: copilotTime || 0,
      dualTime: dualTime || 0,
      instructorTime: instructorTime || 0,
      takeoffsDay: takeoffsDay || 0,
      takeoffsNight: takeoffsNight || 0,
      landingsDay: landingsDay || 0,
      landingsNight: landingsNight || 0,
      condNight: condNight || 0,
      condIFR: condIFR || 0,
      picName: picName || null,
      comment: comment || null,
    },
    include: { aircraft: true },
  });

  return Response.json(flight, { status: 201 });
}
