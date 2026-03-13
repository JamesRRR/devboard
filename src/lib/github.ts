import type { GitHubIssue, GitHubLabel } from "./types";

function getHeaders(): HeadersInit {
  const token = process.env.GITHUB_TOKEN;
  if (!token) {
    throw new Error("GITHUB_TOKEN environment variable is required");
  }
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

function repoUrl(repo: string, path: string): string {
  return `https://api.github.com/repos/${repo}${path}`;
}

// ─── Validation ──────────────────────────────────────────

export async function validateRepo(repo: string): Promise<{ name: string; defaultBranch: string }> {
  const res = await fetch(repoUrl(repo, ""), { headers: getHeaders() });
  if (!res.ok) {
    throw new Error(`Cannot access repo ${repo}: ${res.status}`);
  }
  const data = await res.json();
  return { name: data.full_name, defaultBranch: data.default_branch };
}

// ─── Issues ──────────────────────────────────────────────

export async function fetchIssues(
  repo: string,
  state: "open" | "closed" | "all" = "open",
  maxPages = 5
): Promise<GitHubIssue[]> {
  const issues: GitHubIssue[] = [];
  let page = 1;
  const perPage = 100;

  while (page <= maxPages) {
    const url = repoUrl(repo, `/issues?state=${state}&per_page=${perPage}&page=${page}&sort=updated&direction=desc`);
    const res = await fetch(url, {
      headers: getHeaders(),
      next: { revalidate: 60, tags: ["github-issues"] },
    });

    if (!res.ok) {
      throw new Error(`GitHub API error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    if (data.length === 0) break;

    for (const item of data) {
      if (item.pull_request) continue;
      issues.push({
        number: item.number,
        title: item.title,
        body: item.body || "",
        state: item.state,
        labels: (item.labels || []).map((l: { name: string; color: string; description?: string }) => ({
          name: l.name,
          color: l.color,
          description: l.description || undefined,
        })),
        assignees: (item.assignees || []).map((a: { login: string }) => ({
          login: a.login,
        })),
        createdAt: item.created_at,
        updatedAt: item.updated_at,
        url: item.html_url,
      });
    }

    if (data.length < perPage) break;
    page++;
  }

  return issues;
}

// ─── Labels ──────────────────────────────────────────────

export async function fetchLabels(repo: string): Promise<GitHubLabel[]> {
  const labels: GitHubLabel[] = [];
  let page = 1;

  while (true) {
    const url = repoUrl(repo, `/labels?per_page=100&page=${page}`);
    const res = await fetch(url, { headers: getHeaders() });
    if (!res.ok) throw new Error(`Failed to fetch labels: ${res.status}`);

    const data = await res.json();
    if (data.length === 0) break;

    for (const l of data) {
      labels.push({ name: l.name, color: l.color, description: l.description || undefined });
    }

    if (data.length < 100) break;
    page++;
  }

  return labels;
}

export async function createLabel(
  repo: string,
  name: string,
  color: string,
  description?: string
): Promise<GitHubLabel> {
  const res = await fetch(repoUrl(repo, "/labels"), {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ name, color: color.replace("#", ""), description }),
  });

  if (res.status === 422) {
    // Label already exists
    return { name, color, description };
  }

  if (!res.ok) throw new Error(`Failed to create label: ${res.status}`);
  const data = await res.json();
  return { name: data.name, color: data.color, description: data.description };
}

// ─── Issue CRUD ──────────────────────────────────────────

export async function createIssue(
  repo: string,
  title: string,
  body: string,
  labels: string[]
): Promise<{ number: number; url: string }> {
  const res = await fetch(repoUrl(repo, "/issues"), {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ title, body, labels }),
  });

  if (!res.ok) throw new Error(`Failed to create issue: ${res.status}`);
  const data = await res.json();
  return { number: data.number, url: data.html_url };
}

export async function updateIssue(
  repo: string,
  number: number,
  updates: { state?: string; title?: string; body?: string; labels?: string[] }
): Promise<void> {
  const res = await fetch(repoUrl(repo, `/issues/${number}`), {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify(updates),
  });

  if (!res.ok) throw new Error(`Failed to update issue: ${res.status}`);
}

export async function closeIssue(repo: string, number: number): Promise<void> {
  await updateIssue(repo, number, { state: "closed" });
}

// ─── Labels on Issues ────────────────────────────────────

export async function addLabels(repo: string, number: number, labels: string[]): Promise<void> {
  const res = await fetch(repoUrl(repo, `/issues/${number}/labels`), {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ labels }),
  });

  if (!res.ok) throw new Error(`Failed to add labels: ${res.status}`);
}

export async function removeLabel(repo: string, number: number, label: string): Promise<void> {
  const res = await fetch(repoUrl(repo, `/issues/${number}/labels/${encodeURIComponent(label)}`), {
    method: "DELETE",
    headers: getHeaders(),
  });

  if (!res.ok && res.status !== 404) {
    throw new Error(`Failed to remove label: ${res.status}`);
  }
}

// ─── Comments ────────────────────────────────────────────

export async function postComment(repo: string, number: number, body: string): Promise<void> {
  const res = await fetch(repoUrl(repo, `/issues/${number}/comments`), {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ body }),
  });

  if (!res.ok) throw new Error(`Failed to post comment: ${res.status}`);
}

// ─── Branches ────────────────────────────────────────────

export async function createBranch(repo: string, branchName: string): Promise<string> {
  // Get default branch SHA
  const { defaultBranch } = await validateRepo(repo);
  const refRes = await fetch(repoUrl(repo, `/git/ref/heads/${defaultBranch}`), {
    headers: getHeaders(),
  });

  if (!refRes.ok) throw new Error(`Failed to get ref: ${refRes.status}`);
  const refData = await refRes.json();
  const sha = refData.object.sha;

  // Create new branch
  const res = await fetch(repoUrl(repo, "/git/refs"), {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ ref: `refs/heads/${branchName}`, sha }),
  });

  if (res.status === 422) {
    // Branch already exists
    return branchName;
  }

  if (!res.ok) throw new Error(`Failed to create branch: ${res.status}`);
  return branchName;
}
