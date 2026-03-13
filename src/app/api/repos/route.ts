import { NextResponse } from "next/server";
import { readConfig, addRepo, removeRepo } from "@/lib/config";
import { validateRepo } from "@/lib/github";

export async function GET() {
  const config = await readConfig();
  return NextResponse.json(config);
}

export async function POST(req: Request) {
  const { repoId } = await req.json();
  if (!repoId || !repoId.includes("/")) {
    return NextResponse.json({ error: "Invalid repo format. Use owner/name" }, { status: 400 });
  }

  try {
    const { name } = await validateRepo(repoId);
    const config = await addRepo({
      id: repoId,
      displayName: name.split("/")[1],
      url: `https://github.com/${repoId}`,
      addedAt: new Date().toISOString(),
    });
    return NextResponse.json(config);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to add repo" },
      { status: 400 }
    );
  }
}

export async function DELETE(req: Request) {
  const { repoId } = await req.json();
  const config = await removeRepo(repoId);
  return NextResponse.json(config);
}
