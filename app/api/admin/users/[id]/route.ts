import { NextResponse } from "next/server";
import { prisma } from "../../../../../src/lib/db";
import { managerOnly } from "../../../../../src/auth/guards";
import { hash } from "bcryptjs";

export const PUT = managerOnly(
  async (session, req: Request, { params }: { params: { id: string } }) => {
    try {
      const id = Number.parseInt((await params).id, 10);
      if (!Number.isFinite(id)) {
        return new NextResponse("Invalid user ID", { status: 400 });
      }

      const data = await req.json();
      const { full_name, email, password } = data;

      // Check if user exists
      const existingUser = await prisma.users.findUnique({
        where: { id }
      });

      if (!existingUser) {
        return new NextResponse("User not found", { status: 404 });
      }

      // Check if email is already taken by another user
      if (email && email !== existingUser.email) {
        const emailExists = await prisma.users.findFirst({
          where: { email, NOT: { id } }
        });

        if (emailExists) {
          return new NextResponse("Email already in use", { status: 400 });
        }
      }

      // Prepare update data
      const updateData: any = {
        full_name: full_name || existingUser.full_name,
        email: email || existingUser.email,
      };

      // Hash new password if provided
      if (password) {
        updateData.password_hash = await hash(password, 12);
      }

      // Update user
      const updatedUser = await prisma.users.update({
        where: { id },
        data: updateData,
        select: {
          id: true,
          email: true,
          full_name: true,
          role_id: true,
          created_at: true
        }
      });

      return NextResponse.json(updatedUser);
    } catch (error) {
      console.error('Error updating user:', error);
      return new NextResponse("Internal Server Error", { status: 500 });
    }
  }
);

export const DELETE = managerOnly(
  async (_session, _req: Request, { params }: { params: Promise<{ id: string }> }) => {
    const id = Number.parseInt((await params).id, 10);
    if (!Number.isFinite(id))
      return new NextResponse("Bad Request", { status: 400 });
    await prisma.users.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  }
);
