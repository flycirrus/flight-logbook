/*
  Warnings:

  - Added the required column `flightNumber` to the `FlightEntry` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_FlightEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "flightNumber" INTEGER NOT NULL,
    "date" DATETIME NOT NULL,
    "page" INTEGER,
    "rowOnPage" INTEGER,
    "depPlace" TEXT NOT NULL,
    "depTime" DATETIME,
    "arrPlace" TEXT NOT NULL,
    "arrTime" DATETIME,
    "aircraftId" TEXT NOT NULL,
    "singleEngine" BOOLEAN NOT NULL DEFAULT false,
    "multiEngine" BOOLEAN NOT NULL DEFAULT false,
    "totalFlightTime" INTEGER NOT NULL DEFAULT 0,
    "multiPilotTime" INTEGER NOT NULL DEFAULT 0,
    "picTime" INTEGER NOT NULL DEFAULT 0,
    "copilotTime" INTEGER NOT NULL DEFAULT 0,
    "dualTime" INTEGER NOT NULL DEFAULT 0,
    "instructorTime" INTEGER NOT NULL DEFAULT 0,
    "takeoffsDay" INTEGER NOT NULL DEFAULT 0,
    "takeoffsNight" INTEGER NOT NULL DEFAULT 0,
    "landingsDay" INTEGER NOT NULL DEFAULT 0,
    "landingsNight" INTEGER NOT NULL DEFAULT 0,
    "condNight" INTEGER NOT NULL DEFAULT 0,
    "condIFR" INTEGER NOT NULL DEFAULT 0,
    "picName" TEXT,
    "comment" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "FlightEntry_aircraftId_fkey" FOREIGN KEY ("aircraftId") REFERENCES "Aircraft" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_FlightEntry" ("aircraftId", "arrPlace", "arrTime", "comment", "condIFR", "condNight", "copilotTime", "createdAt", "date", "depPlace", "depTime", "dualTime", "id", "instructorTime", "landingsDay", "landingsNight", "multiEngine", "multiPilotTime", "page", "picName", "picTime", "singleEngine", "takeoffsDay", "takeoffsNight", "totalFlightTime", "updatedAt") SELECT "aircraftId", "arrPlace", "arrTime", "comment", "condIFR", "condNight", "copilotTime", "createdAt", "date", "depPlace", "depTime", "dualTime", "id", "instructorTime", "landingsDay", "landingsNight", "multiEngine", "multiPilotTime", "page", "picName", "picTime", "singleEngine", "takeoffsDay", "takeoffsNight", "totalFlightTime", "updatedAt" FROM "FlightEntry";
DROP TABLE "FlightEntry";
ALTER TABLE "new_FlightEntry" RENAME TO "FlightEntry";
CREATE UNIQUE INDEX "FlightEntry_flightNumber_key" ON "FlightEntry"("flightNumber");
CREATE INDEX "FlightEntry_date_idx" ON "FlightEntry"("date");
CREATE INDEX "FlightEntry_aircraftId_idx" ON "FlightEntry"("aircraftId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
