import "dotenv/config";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Einmal-Migration: alle Datensätze aus der lokalen SQLite (dev.db) in die
// Online-Postgres-DB kopieren. Nutzt das sqlite3-CLI zum Auslesen (kein extra
// npm-Paket nötig) und Prisma/pg zum Schreiben. Idempotent dank upsert auf id.
//
//   npm run db:migrate-data   (DATABASE_URL muss in .env gesetzt sein)

const DB = path.join(process.cwd(), "dev.db");

function query<T = Record<string, unknown>>(sql: string): T[] {
  const out = execFileSync("sqlite3", ["-json", DB, sql], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  }).trim();
  return out ? (JSON.parse(out) as T[]) : [];
}

const toBool = (v: unknown) => v === 1 || v === "1" || v === true;
const toDate = (v: unknown) => (v ? new Date(v as string) : null);

const url = process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL;
if (!url) {
  console.error("FEHLER: DATABASE_URL ist nicht gesetzt (.env prüfen).");
  process.exit(1);
}
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

async function main() {
  const aircraft = query("SELECT * FROM Aircraft");
  const flights = query("SELECT * FROM FlightEntry");
  console.log(
    `Gelesen aus dev.db: ${aircraft.length} Flugzeuge, ${flights.length} Flüge.`
  );

  for (const a of aircraft) {
    await prisma.aircraft.upsert({
      where: { id: a.id as string },
      update: {},
      create: {
        id: a.id as string,
        model: a.model as string,
        registration: (a.registration as string) ?? null,
        category: a.category as string,
        engineType: a.engineType as string,
        isMultiPilot: toBool(a.isMultiPilot),
      },
    });
  }
  console.log(`✓ ${aircraft.length} Flugzeuge geschrieben.`);

  let n = 0;
  for (const f of flights) {
    await prisma.flightEntry.upsert({
      where: { id: f.id as string },
      update: {},
      create: {
        id: f.id as string,
        flightNumber: f.flightNumber as number,
        date: toDate(f.date)!,
        page: (f.page as number) ?? null,
        rowOnPage: (f.rowOnPage as number) ?? null,
        depPlace: f.depPlace as string,
        depTime: toDate(f.depTime),
        arrPlace: f.arrPlace as string,
        arrTime: toDate(f.arrTime),
        aircraftId: f.aircraftId as string,
        singleEngine: toBool(f.singleEngine),
        multiEngine: toBool(f.multiEngine),
        totalFlightTime: (f.totalFlightTime as number) ?? 0,
        multiPilotTime: (f.multiPilotTime as number) ?? 0,
        picTime: (f.picTime as number) ?? 0,
        copilotTime: (f.copilotTime as number) ?? 0,
        dualTime: (f.dualTime as number) ?? 0,
        instructorTime: (f.instructorTime as number) ?? 0,
        takeoffsDay: (f.takeoffsDay as number) ?? 0,
        takeoffsNight: (f.takeoffsNight as number) ?? 0,
        landingsDay: (f.landingsDay as number) ?? 0,
        landingsNight: (f.landingsNight as number) ?? 0,
        condNight: (f.condNight as number) ?? 0,
        condIFR: (f.condIFR as number) ?? 0,
        picName: (f.picName as string) ?? null,
        comment: (f.comment as string) ?? null,
        createdAt: toDate(f.createdAt) ?? new Date(),
        updatedAt: toDate(f.updatedAt) ?? new Date(),
      },
    });
    n++;
    if (n % 100 === 0) console.log(`  … ${n}/${flights.length} Flüge`);
  }
  console.log(`✓ ${flights.length} Flüge geschrieben.`);

  const total = await prisma.flightEntry.count();
  console.log(`\nFertig. In der Online-DB stehen jetzt ${total} Flüge.`);
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
