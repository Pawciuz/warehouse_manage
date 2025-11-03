import { NextResponse } from "next/server";
import { prisma } from "../../../src/lib/db";
import { requireAuth, getUserId } from "../../../src/auth/guards";

export async function GET() {
  const items = await prisma.items.findMany({ include: { categories: true } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const sessionOr = await requireAuth();
  if (sessionOr instanceof NextResponse) return sessionOr;
  const session = sessionOr;
  const data = await req.json();
  const created = await prisma.items.create({
    data: {
      name: data.name,
      sku: data.sku,
      category_id: data.categoryId,
      quantity: data.quantity ?? 0,
      location: data.location ?? null,
      image_key: data.imageKey ?? null,
    },
  });
  await prisma.operations.create({
    data: {
      user_id: getUserId(session) || 1,
      item_id: created.id,
      type: "ADD",
      quantity_before: 0,
      quantity_after: created.quantity,
    },
  });
  return NextResponse.json(created, { status: 201 });
}
