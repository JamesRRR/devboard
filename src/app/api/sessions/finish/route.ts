import { NextResponse } from "next/server";
import { readConfig } from "@/lib/config";
import { removeLabel, postComment, closeIssue } from "@/lib/github";

const SESSION_LABEL = "devboard-active";

export async function POST(req: Request) {
  const config = await readConfig();
  if (!config.activeRepo) {
    return NextResponse.json({ error: "No active repo" }, { status: 400 });
  }

  const { issueNumber, summary, shouldClose = false } = await req.json();
  if (!issueNumber) {
    return NextResponse.json({ error: "issueNumber is required" }, { status: 400 });
  }

  const repo = config.activeRepo;

  try {
    // Remove session label
    await removeLabel(repo, issueNumber, SESSION_LABEL);

    // Post summary comment
    const commentBody = summary
      ? `Work finished via Devboard.\n\n**Summary:** ${summary}`
      : "Work finished via Devboard.";
    await postComment(repo, issueNumber, commentBody);

    // Optionally close
    if (shouldClose) {
      await closeIssue(repo, issueNumber);
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to finish session" },
      { status: 500 }
    );
  }
}
