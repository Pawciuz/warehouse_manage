import { NextResponse } from "next/server";

export async function GET() {
  const present = !!process.env.DATABASE_URL
  const preview = process.env.DATABASE_URL ? process.env.DATABASE_URL.replace(/:[^@]+@/, ":***@") : null
  return NextResponse.json({ present, preview })
}


