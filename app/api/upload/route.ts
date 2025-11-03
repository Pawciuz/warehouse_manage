import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { auth } from "../../../src/auth/config";
import { s3 } from "../../../src/lib/s3";

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return new NextResponse("Forbidden", { status: 403 });
  const form = await req.formData();
  const file = form.get("file") as File | null;
  if (!file) return new NextResponse("Bad Request", { status: 400 });
  const arrayBuffer = await file.arrayBuffer();
  const key = `images/${Date.now()}-${file.name}`;
  await s3.send(
    new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: key,
      Body: Buffer.from(arrayBuffer),
      ContentType: file.type,
    })
  );
  return NextResponse.json({ key });
}
