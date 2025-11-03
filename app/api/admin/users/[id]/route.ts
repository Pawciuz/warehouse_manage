import { NextResponse } from "next/server";
import { prisma } from "../../../../../src/lib/db";
import { managerOnly } from "../../../../../src/auth/guards";

export const DELETE = managerOnly(
  async (_session, _req: Request, { params }: { params: { id: string } }) => {
    const id = Number.parseInt(params.id, 10);
    if (!Number.isFinite(id))
      return new NextResponse("Bad Request", { status: 400 });
    await prisma.users.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  }
);
