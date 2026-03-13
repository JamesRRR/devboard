import { readFile, writeFile, mkdir } from "fs/promises";
import path from "path";
import type { DevboardConfig, RepoConfig } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const CONFIG_PATH = path.join(DATA_DIR, "config.json");

const DEFAULT_CONFIG: DevboardConfig = {
  repos: [],
  activeRepo: null,
};

export async function readConfig(): Promise<DevboardConfig> {
  try {
    const raw = await readFile(CONFIG_PATH, "utf-8");
    return JSON.parse(raw) as DevboardConfig;
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export async function writeConfig(config: DevboardConfig): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(CONFIG_PATH, JSON.stringify(config, null, 2));
}

export async function addRepo(repo: RepoConfig): Promise<DevboardConfig> {
  const config = await readConfig();
  if (config.repos.some((r) => r.id === repo.id)) {
    return config;
  }
  config.repos.push(repo);
  if (!config.activeRepo) {
    config.activeRepo = repo.id;
  }
  await writeConfig(config);
  return config;
}

export async function removeRepo(repoId: string): Promise<DevboardConfig> {
  const config = await readConfig();
  config.repos = config.repos.filter((r) => r.id !== repoId);
  if (config.activeRepo === repoId) {
    config.activeRepo = config.repos[0]?.id ?? null;
  }
  await writeConfig(config);
  return config;
}

export async function setActiveRepo(repoId: string): Promise<DevboardConfig> {
  const config = await readConfig();
  if (!config.repos.some((r) => r.id === repoId)) {
    throw new Error(`Repo ${repoId} not found`);
  }
  config.activeRepo = repoId;
  await writeConfig(config);
  return config;
}
