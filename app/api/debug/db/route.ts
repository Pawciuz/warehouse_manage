import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/db";

export async function GET() {
  try {
    console.log("process.env.DATABASE_URL", process.env.DATABASE_URL);
    const hasEnv = !!process.env.DATABASE_URL;
    const envPreview = process.env.DATABASE_URL
      ? process.env.DATABASE_URL.replace(/:[^@]+@/, ":***@")
      : null;
    const ping = await prisma.$queryRaw`SELECT 1 as ok`;
    const roleCount = await prisma.roles.count();
    const userCount = await prisma.users.count();
    const itemCount = await prisma.items.count();
    const firstUsers = await prisma.users.findMany({
      take: 3,
      select: { id: true, email: true, full_name: true },
    });
    return NextResponse.json({
      ok: true,
      hasEnv,
      envPreview,
      ping,
      roleCount,
      userCount,
      itemCount,
      firstUsers,
    });
  } catch (e: any) {
    return NextResponse.json(
      {
        ok: false,
        error: String(e),
        stack: e?.stack,
        envPresent: !!process.env.DATABASE_URL,
      },
      { status: 500 }
    );
  }
}
