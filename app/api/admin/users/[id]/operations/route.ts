import { NextResponse } from "next/server";
import { prisma } from "../../../../../../src/lib/db";
import { managerOnly } from "../../../../../../src/auth/guards";

export const GET = managerOnly(
  async (_session, _req: Request, { params }: { params: { id: string } }) => {
    const { id: idStr } = await params;
    const id = Number.parseInt(idStr, 10);
    if (!Number.isFinite(id))
      return new NextResponse("Bad Request", { status: 400 });
    const ops = await prisma.operations.findMany({
      where: { user_id: id },
      include: { items: true },
      orderBy: { created_at: "desc" },
      take: 25,
    });
    return NextResponse.json(ops);
  }
);
