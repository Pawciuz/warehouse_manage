import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/db";
import { managerOnly } from "../../../../src/auth/guards";

export const GET = managerOnly(async (_session, req: Request) => {
  const { searchParams } = new URL(req.url);
  const size = Math.min(
    100,
    Math.max(1, parseInt(searchParams.get("size") || "10", 10))
  );
  const after = searchParams.get("after");
  const whereCursor = after ? { id: Number(after) } : undefined;
  const rows = await prisma.users.findMany({
    include: { roles: true },
    orderBy: { id: "asc" },
    cursor: whereCursor,
    skip: whereCursor ? 1 : 0,
    take: size,
  });
  const total = await prisma.users.count();
  const nextAfter = rows.length === size ? rows[rows.length - 1].id : null;
  return NextResponse.json({ size, total, rows, nextAfter });
});
