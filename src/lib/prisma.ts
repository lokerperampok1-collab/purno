import { PrismaClient } from "@prisma/client";
import { ensureDatabaseSchema } from "@/lib/ensure-db";

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

ensureDatabaseSchema();

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
