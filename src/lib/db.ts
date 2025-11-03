import { PrismaClient } from "@prisma/client";
if (!process.env.DATABASE_URL) {
  try {
    // Load .env.local first, then fallback to .env
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    require("dotenv").config({ path: ".env.local" });
    if (!process.env.DATABASE_URL) {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      require("dotenv").config();
    }
  } catch {}
}

const globalForPrisma = global as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
