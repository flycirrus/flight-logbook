-- CreateTable
CREATE TABLE "Aircraft" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "model" TEXT NOT NULL,
    "registration" TEXT,
    "category" TEXT NOT NULL,
    "engineType" TEXT NOT NULL,
    "isMultiPilot" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "FlightEntry" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "date" DATETIME NOT NULL,
    "page" INTEGER,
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

-- CreateIndex
CREATE UNIQUE INDEX "Aircraft_model_registration_key" ON "Aircraft"("model", "registration");

-- CreateIndex
CREATE INDEX "FlightEntry_date_idx" ON "FlightEntry"("date");

-- CreateIndex
CREATE INDEX "FlightEntry_aircraftId_idx" ON "FlightEntry"("aircraftId");
