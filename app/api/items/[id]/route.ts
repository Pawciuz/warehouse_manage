import { NextResponse } from "next/server";
import { prisma } from "../../../../src/lib/db";
import { requireAuth, isManager, getUserId } from "../../../../src/auth/guards";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const sessionOr = await requireAuth();
  if (sessionOr instanceof NextResponse) return sessionOr;
  const session = sessionOr;
  const data = await req.json();
  const { id: idStr } = await params;
  const id = Number.parseInt(idStr, 10);
  if (!Number.isFinite(id))
    return new NextResponse("Bad Request", { status: 400 });
  if (!isManager(session)) {
    const meId = getUserId(session);
    const owns = await prisma.operations.findFirst({
      where: { item_id: id, user_id: meId, type: "ADD" },
    });
    if (!owns) return new NextResponse("Forbidden", { status: 403 });
  }
  const before = await prisma.items.findUnique({ where: { id } });
  if (!before) return new NextResponse("Not Found", { status: 404 });
  const updated = await prisma.items.update({
    where: { id },
    data: {
      name: data.name ?? before.name,
      sku: data.sku ?? before.sku,
      category_id: data.categoryId ?? before.category_id,
      quantity: data.quantity ?? before.quantity,
      location: data.location ?? before.location,
      image_key: data.imageKey ?? before.image_key,
    },
  });
  const appUser = session.user?.email
    ? await prisma.users.findUnique({ where: { email: session.user.email } })
    : null;
  await prisma.operations.create({
    data: {
      user_id: appUser?.id ?? 1,
      item_id: id,
      type: "UPDATE",
      quantity_before: before.quantity,
      quantity_after: updated.quantity,
    },
  });
  return NextResponse.json(updated);
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const sessionOr = await requireAuth();
  if (sessionOr instanceof NextResponse) return sessionOr;
  const session = sessionOr;
  const { id: idStr } = await params;
  const id = Number.parseInt(idStr, 10);
  if (!Number.isFinite(id))
    return new NextResponse("Bad Request", { status: 400 });
  if (!isManager(session)) {
    const meId = getUserId(session);
    const owns = await prisma.operations.findFirst({
      where: { item_id: id, user_id: meId, type: "ADD" },
    });
    if (!owns) return new NextResponse("Forbidden", { status: 403 });
  }
  const before = await prisma.items.findUnique({ where: { id } });
  if (!before) return new NextResponse("Not Found", { status: 404 });
  await prisma.items.delete({ where: { id } });
  const appUser = session.user?.email
    ? await prisma.users.findUnique({ where: { email: session.user.email } })
    : null;
  await prisma.operations.create({
    data: {
      user_id: appUser?.id ?? 1,
      item_id: id,
      type: "REMOVE",
      quantity_before: before.quantity,
      quantity_after: 0,
    },
  });
  return new NextResponse(null, { status: 204 });
}
