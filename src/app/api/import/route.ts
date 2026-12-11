import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { classifyAircraft } from "@/lib/aircraft-categories";
import * as XLSX from "xlsx";

const COLUMN_NAMES = [
  "Date", "Dep Place", "Dep Time", "Arr Place", "Arr Time", "Model",
  "Registration", "SE", "ME", "Total Flight Time", "Multi Pilot Time", "PIC name",
  "TO day", "TO night", "Land day", "Land night", "Cond night",
  "Cond IFR", "PIC time", "CO-P time", "DUAL time", "INSTR time", "comment",
];

function parseDate(value: unknown): Date | null {
  if (value == null) return null;
  if (typeof value === "number") {
    if (value < 1) return null;
    const parsed = XLSX.SSF.parse_date_code(value);
    if (!parsed) return null;
    return new Date(Date.UTC(parsed.y, parsed.m - 1, parsed.d));
  }
  if (typeof value === "string") {
    const match = value.match(/^(\d{1,2})[-.](\d{1,2})[-.](\d{4})$/);
    if (match) {
      const [, d, m, y] = match;
      return new Date(Date.UTC(parseInt(y), parseInt(m) - 1, parseInt(d)));
    }
  }
  return null;
}

function excelTimeToMinutes(value: unknown): number {
  if (value == null || value === "") return 0;
  if (typeof value === "number") {
    return Math.round(value * 24 * 60);
  }
  if (typeof value === "string") {
    const parts = value.split(":");
    if (parts.length === 2) {
      return (parseInt(parts[0]) || 0) * 60 + (parseInt(parts[1]) || 0);
    }
  }
  return 0;
}

function parseIntSafe(value: unknown): number {
  if (value == null || value === "") return 0;
  const n = parseInt(String(value));
  return isNaN(n) ? 0 : n;
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return Response.json({ error: "No file provided" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const workbook = XLSX.read(buffer, { type: "buffer" });

  // Only process Pg/PG sheets (skip Overview and other non-page sheets)
  const pageSheets = workbook.SheetNames.filter(
    (name) => /^[Pp][Gg]\d+$/i.test(name)
  );

  // Get the current max flight number
  const lastFlight = await prisma.flightEntry.findFirst({
    orderBy: { flightNumber: "desc" },
  });
  let nextFlightNumber = (lastFlight?.flightNumber ?? 0) + 1;

  let imported = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const sheetName of pageSheets) {
    const sheet = workbook.Sheets[sheetName];
    const raw = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: null, raw: true }) as unknown[][];

    // 18 data rows per page: rows 3-20 (0-indexed), matching Python's iloc[:18]
    const dataRows = raw.slice(3, 21);
    const pageNum = parseInt(sheetName.replace(/\D/g, "")) || null;

    for (let rowIdx = 0; rowIdx < dataRows.length; rowIdx++) {
      const row = dataRows[rowIdx];
      if (!row || row.length < 6) continue;

      const mapped: Record<string, unknown> = {};
      COLUMN_NAMES.forEach((col, i) => {
        mapped[col] = row[i];
      });

      const dateRaw = mapped["Date"];
      const model = mapped["Model"] as string | null;
      const depPlace = mapped["Dep Place"] as string | null;
      const arrPlace = mapped["Arr Place"] as string | null;

      if (!dateRaw || !model) {
        skipped++;
        continue;
      }

      const date = parseDate(dateRaw);
      if (!date) {
        skipped++;
        continue;
      }

      const totalTime = excelTimeToMinutes(mapped["Total Flight Time"]);

      try {
        const classification = classifyAircraft(String(model));
        const registration = mapped["Registration"]
          ? String(mapped["Registration"]).trim()
          : "";

        const aircraft = await prisma.aircraft.upsert({
          where: {
            model_registration: {
              model: String(model).trim(),
              registration,
            },
          },
          update: {},
          create: {
            model: String(model).trim(),
            registration,
            category: classification.category,
            engineType: classification.engineType,
            isMultiPilot: classification.isMultiPilot,
          },
        });

        await prisma.flightEntry.create({
          data: {
            flightNumber: nextFlightNumber++,
            date,
            page: pageNum,
            rowOnPage: rowIdx + 1,
            depPlace: depPlace ? String(depPlace).trim() : "-",
            depTime: null,
            arrPlace: arrPlace ? String(arrPlace).trim() : "-",
            arrTime: null,
            aircraftId: aircraft.id,
            singleEngine: mapped["SE"] != null && mapped["SE"] !== "",
            multiEngine: mapped["ME"] != null && mapped["ME"] !== "",
            totalFlightTime: totalTime,
            multiPilotTime: excelTimeToMinutes(mapped["Multi Pilot Time"]),
            picTime: excelTimeToMinutes(mapped["PIC time"]),
            copilotTime: excelTimeToMinutes(mapped["CO-P time"]),
            dualTime: excelTimeToMinutes(mapped["DUAL time"]),
            instructorTime: excelTimeToMinutes(mapped["INSTR time"]),
            takeoffsDay: parseIntSafe(mapped["TO day"]),
            takeoffsNight: parseIntSafe(mapped["TO night"]),
            landingsDay: parseIntSafe(mapped["Land day"]),
            landingsNight: parseIntSafe(mapped["Land night"]),
            condNight: excelTimeToMinutes(mapped["Cond night"]),
            condIFR: excelTimeToMinutes(mapped["Cond IFR"]),
            picName: mapped["PIC name"] ? String(mapped["PIC name"]).trim() : null,
            comment: mapped["comment"] ? String(mapped["comment"]).trim() : null,
          },
        });

        imported++;
      } catch (e) {
        errors.push(`Sheet ${sheetName}, Row ${rowIdx + 4}: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
  }

  return Response.json({
    imported,
    skipped,
    errors: errors.slice(0, 20),
    totalSheets: pageSheets.length,
    skippedSheets: workbook.SheetNames.filter((n) => !pageSheets.includes(n)),
  });
}
