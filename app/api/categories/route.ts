import { NextResponse } from "next/server";
import { prisma } from "../../../src/lib/db";
import { auth } from "../../../src/auth/config";

export async function GET() {
  const categories = await prisma.categories.findMany();
  return NextResponse.json(categories);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session || (session.user as any)?.role !== "MANAGER")
    return new NextResponse("Forbidden", { status: 403 });
  const body = await req.json();
  const created = await prisma.categories.create({
    data: { name: body.name, description: body.description ?? null },
  });
  return NextResponse.json(created, { status: 201 });
}
