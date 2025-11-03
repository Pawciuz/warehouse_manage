import { NextResponse } from "next/server";
import { auth } from "./config";
import type { Session } from "next-auth";

export async function requireAuth(): Promise<Session | NextResponse> {
  const session = await auth();
  if (!session) return new NextResponse("Forbidden", { status: 403 });
  return session;
}

export function isManager(session: Session): boolean {
  return (session.user as any)?.role === "MANAGER";
}

export function getUserId(session: Session): number {
  return Number((session.user as any)?.id);
}

export async function requireManager(): Promise<Session | NextResponse> {
  const session = await requireAuth();
  if (session instanceof NextResponse) return session;
  if (!isManager(session))
    return new NextResponse("Forbidden", { status: 403 });
  return session;
}

export function managerOnly<Ctx = any>(
  handler: (session: Session, req: Request, ctx: Ctx) => Promise<NextResponse>
) {
  return async (req: Request, ctx: Ctx) => {
    const session = await requireManager();
    if (session instanceof NextResponse) return session;
    return handler(session, req, ctx);
  };
}
