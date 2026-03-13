import { NextResponse } from "next/server";
import { readConfig } from "@/lib/config";
import { updateIssue } from "@/lib/github";

export async function PATCH(req: Request, { params }: { params: Promise<{ number: string }> }) {
  const config = await readConfig();
  if (!config.activeRepo) {
    return NextResponse.json({ error: "No active repo" }, { status: 400 });
  }

  const { number } = await params;
  const issueNumber = parseInt(number, 10);
  if (isNaN(issueNumber)) {
    return NextResponse.json({ error: "Invalid issue number" }, { status: 400 });
  }

  const updates = await req.json();

  try {
    await updateIssue(config.activeRepo, issueNumber, updates);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to update issue" },
      { status: 500 }
    );
  }
}
