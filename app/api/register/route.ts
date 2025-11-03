import { NextResponse } from "next/server";
import { prisma } from "../../../src/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email || "").toLowerCase().trim();
    const password = String(body.password || "").trim();
    const fullName = String(body.fullName || "").trim();
    if (!email || !password || !fullName) {
      return new NextResponse("Bad Request", { status: 400 });
    }
    const exists = await prisma.users.findUnique({ where: { email } });
    if (exists) return new NextResponse("Conflict", { status: 409 });
    const role = await prisma.roles.findUnique({ where: { name: "WORKER" } });
    const roleId = role?.id ?? (await prisma.roles.create({ data: { name: "WORKER" } })).id;
    const hash = await bcrypt.hash(password, 10);
    const created = await prisma.users.create({
      data: { email, password_hash: hash, full_name: fullName, role_id: roleId },
      select: { id: true, email: true, full_name: true },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    return new NextResponse("Server Error", { status: 500 });
  }
}


