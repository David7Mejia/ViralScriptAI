import { NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";

export async function POST() {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  // requireSession already upserts the user, so just return success
  return NextResponse.json({
    id: auth.user.id,
    email: auth.user.email,
    name: auth.user.name,
  });
}
