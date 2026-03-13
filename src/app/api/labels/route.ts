import { NextResponse } from "next/server";
import { readConfig } from "@/lib/config";
import { fetchLabels, createLabel } from "@/lib/github";

export async function GET() {
  const config = await readConfig();
  if (!config.activeRepo) {
    return NextResponse.json([]);
  }

  try {
    const labels = await fetchLabels(config.activeRepo);
    return NextResponse.json(labels);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to fetch labels" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const config = await readConfig();
  if (!config.activeRepo) {
    return NextResponse.json({ error: "No active repo" }, { status: 400 });
  }

  const { name, color, description } = await req.json();
  if (!name || !color) {
    return NextResponse.json({ error: "name and color required" }, { status: 400 });
  }

  try {
    const label = await createLabel(config.activeRepo, name, color, description);
    return NextResponse.json(label);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to create label" },
      { status: 500 }
    );
  }
}
