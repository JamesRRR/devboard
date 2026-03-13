import { NextRequest, NextResponse } from "next/server";
import { readConfig } from "@/lib/config";
import { fetchIssues, createIssue } from "@/lib/github";

export async function GET(req: NextRequest) {
  const config = await readConfig();
  if (!config.activeRepo) {
    return NextResponse.json([]);
  }

  const state = (req.nextUrl.searchParams.get("state") as "open" | "closed" | "all") || "open";

  try {
    const issues = await fetchIssues(config.activeRepo, state);
    return NextResponse.json(issues);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to fetch issues" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const config = await readConfig();
  if (!config.activeRepo) {
    return NextResponse.json({ error: "No active repo" }, { status: 400 });
  }

  const { title, body, labels } = await req.json();
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }

  try {
    const result = await createIssue(config.activeRepo, title, body || "", labels || []);
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to create issue" },
      { status: 500 }
    );
  }
}
