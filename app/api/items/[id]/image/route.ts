import { NextResponse } from "next/server";
import { prisma } from "../../../../../src/lib/db";
import { auth } from "../../../../../src/auth/config";
import { PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from "../../../../../src/lib/s3";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return new NextResponse("Forbidden", { status: 403 });
  const { id: idStr } = await params;
  const id = Number.parseInt(idStr, 10);
  if (!Number.isFinite(id))
    return new NextResponse("Bad Request", { status: 400 });

  const item = await prisma.items.findUnique({ where: { id } });
  if (!item) return new NextResponse("Not Found", { status: 404 });

  const isManager = (session.user as any)?.role === "MANAGER";
  if (!isManager) {
    const me = session.user?.email
      ? await prisma.users.findUnique({ where: { email: session.user.email } })
      : null;
    const owns = me
      ? await prisma.operations.findFirst({
          where: { item_id: id, user_id: me.id, type: "ADD" },
        })
      : null;
    if (!owns) return new NextResponse("Forbidden", { status: 403 });
  }

  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) return new NextResponse("Bad Request", { status: 400 });

  const newKey = `images/${Date.now()}-${file.name}`;
  const buf = Buffer.from(await file.arrayBuffer());

  if (item.image_key) {
    try {
      await s3.send(
        new DeleteObjectCommand({
          Bucket: process.env.S3_BUCKET,
          Key: item.image_key,
        })
      );
    } catch {}
  }

  await s3.send(
    new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: newKey,
      Body: buf,
      ContentType: file.type,
    })
  );
  const updated = await prisma.items.update({
    where: { id },
    data: { image_key: newKey },
  });
  return NextResponse.json({
    key: newKey,
    item: { id: updated.id, image_key: updated.image_key },
  });
}
