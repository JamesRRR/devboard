import { NextResponse } from "next/server";
import { setActiveRepo } from "@/lib/config";

export async function PUT(req: Request) {
  const { repoId } = await req.json();

  try {
    const config = await setActiveRepo(repoId);
    return NextResponse.json(config);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to set active repo" },
      { status: 400 }
    );
  }
}
