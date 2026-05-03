import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { generateStreamUserToken } from "@/lib/stream-user-token";

export const runtime = "nodejs";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const secret = process.env.STREAM_SECRET_KEY;
  if (!secret) {
    return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 });
  }

  const token = generateStreamUserToken(userId, secret);
  return NextResponse.json({ token });
}
