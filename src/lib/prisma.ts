import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Eine Client-Instanz pro Prozess (Hot-Reload-sicher), wie im Emptyleg-Portal / Kidslocal.
// Postgres via Driver-Adapter; Verbindung aus DATABASE_URL (Vercel Prisma Postgres).
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  // Serverless: gepoolte Verbindung bevorzugen (vermeidet Connection-Erschöpfung); sonst direkt.
  const url = process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL;
  const adapter = new PrismaPg({ connectionString: url });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
