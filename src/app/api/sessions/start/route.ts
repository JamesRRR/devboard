import { NextResponse } from "next/server";
import { readConfig } from "@/lib/config";
import { addLabels, postComment, createBranch, createLabel, fetchIssues } from "@/lib/github";
import { slugify } from "@/lib/issue-parser";

const SESSION_LABEL = "devboard-active";

export async function POST(req: Request) {
  const config = await readConfig();
  if (!config.activeRepo) {
    return NextResponse.json({ error: "No active repo" }, { status: 400 });
  }

  const { issueNumber, branchPrefix = "fix" } = await req.json();
  if (!issueNumber) {
    return NextResponse.json({ error: "issueNumber is required" }, { status: 400 });
  }

  const repo = config.activeRepo;

  try {
    // Fetch issue to get title
    const issues = await fetchIssues(repo, "open", 1);
    const issue = issues.find((i) => i.number === issueNumber);
    const titleSlug = issue ? slugify(issue.title) : "task";

    // Ensure label exists
    await createLabel(repo, SESSION_LABEL, "1d76db", "Active devboard session");

    // Add label
    await addLabels(repo, issueNumber, [SESSION_LABEL]);

    // Create branch
    const branchName = `${branchPrefix}/issue-${issueNumber}-${titleSlug}`;
    await createBranch(repo, branchName);

    // Post comment
    await postComment(
      repo,
      issueNumber,
      `Work started via Devboard — Branch: \`${branchName}\``
    );

    return NextResponse.json({ ok: true, branch: branchName });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to start session" },
      { status: 500 }
    );
  }
}
