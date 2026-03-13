import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST() {
  revalidateTag("github-issues");
  return NextResponse.json({ ok: true });
}
