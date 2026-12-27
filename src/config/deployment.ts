type BuildEnvironment = Record<string, string | undefined>;

const LOCAL_SITE_URL = "http://localhost:3000";

/**
 * Normalizes a GitHub Pages base path.
 * "" and "/" both mean the site is served from the domain root.
 */
export function normalizeBasePath(value: string | undefined): string {
  const trimmed = value?.trim() ?? "";

  if (!trimmed || trimmed === "/") {
    return "";
  }

  return `/${trimmed.replace(/^\/+|\/+$/g, "")}`;
}

/**
 * Resolves the public base path at build time.
 *
 * - An explicit, non-empty NEXT_PUBLIC_BASE_PATH wins (use "/" to force root).
 * - In GitHub Actions, <owner>.github.io serves from "/" and every other
 *   repository is served from "/<repository>".
 * - Local builds default to "/" so `pnpm dev` opens at localhost:3000.
 */
export function resolveBasePath(env: BuildEnvironment = process.env): string {
  const explicit = env.NEXT_PUBLIC_BASE_PATH?.trim();

  if (explicit) {
    return normalizeBasePath(explicit);
  }

  const [owner, repository] = (env.GITHUB_REPOSITORY ?? "").split("/");

  if (!owner || !repository) {
    return "";
  }

  return repository.toLowerCase() === `${owner}.github.io`.toLowerCase()
    ? ""
    : `/${repository}`;
}

/**
 * Public origin (+ path on GitHub project sites) used for absolute metadata.
 */
export function resolveSiteUrl(env: BuildEnvironment = process.env): string {
  const explicit = env.NEXT_PUBLIC_SITE_URL?.trim();

  if (explicit) {
    return explicit.replace(/\/+$/, "");
  }

  const [owner, repository] = (env.GITHUB_REPOSITORY ?? "").split("/");

  if (!owner || !repository) {
    return LOCAL_SITE_URL;
  }

  return `https://${owner}.github.io${resolveBasePath(env)}`;
}
