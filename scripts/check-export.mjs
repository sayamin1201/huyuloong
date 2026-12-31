#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const outDir = path.join(root, "out");
const notFoundPath = path.join(outDir, "404.html");
const failures = [];
const notes = [];

const requiredPages = [
  "index.html",
  "about/index.html",
  "now/index.html",
  "writing/index.html",
  "fun/index.html",
  "fun/2048/index.html",
  "fun/memory/index.html",
  "fun/pipes/index.html",
  "contact/index.html",
];

function check(condition, message) {
  if (!condition) failures.push(message);
}

function readText(filePath) {
  return fs.readFileSync(filePath, "utf8").replaceAll("&amp;", "&");
}

function normalizeBasePath(value) {
  const trimmed = value?.trim() ?? "";

  if (!trimmed || trimmed === "/") {
    return "";
  }

  return `/${trimmed.replace(/^\/+|\/+$/g, "")}`;
}

// Mirrors src/config/deployment.ts so the check also catches a build made with
// the wrong basePath, rather than only trusting the URLs it finds in the HTML.
function getExpectedBasePath(env) {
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

function decodeUrl(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

if (!fs.existsSync(outDir) || !fs.statSync(outDir).isDirectory()) {
  process.stderr.write("Static export check failed: out/ does not exist. Run `pnpm build` first.\n");
  process.exit(1);
}

check(fs.existsSync(notFoundPath), "out/404.html is missing");

for (const page of requiredPages) {
  check(fs.existsSync(path.join(outDir, page)), `Required exported page is missing: out/${page}`);
}

if (failures.length > 0) {
  process.stderr.write(`${failures.map((failure) => `- ${failure}`).join("\n")}\n`);
  process.exit(1);
}

const expectedBasePath = getExpectedBasePath(process.env);
let basePath = null;
let checkedPages = 0;
let checkedUrls = 0;
let checkedHashLinks = 0;
const homeHrefs = new Set();

function resolveOutputFile(decodedPath) {
  if (expectedBasePath) {
    if (decodedPath !== expectedBasePath && !decodedPath.startsWith(`${expectedBasePath}/`)) {
      return { error: `URL is outside the expected basePath ${expectedBasePath}: ${decodedPath}` };
    }
  }

  const relativeUrl = expectedBasePath ? decodedPath.slice(expectedBasePath.length) : decodedPath;
  const relativeFile = relativeUrl.replace(/^\/+/, "") || "index.html";
  let filePath = path.resolve(outDir, relativeFile);
  const insideOut = filePath === outDir || filePath.startsWith(`${outDir}${path.sep}`);

  if (!insideOut) {
    return { error: `URL escapes out/: ${decodedPath}` };
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    return { error: `Referenced URL does not exist: ${decodedPath}` };
  }

  return { filePath };
}

for (const page of requiredPages) {
  const pagePath = path.join(outDir, page);
  const html = readText(pagePath);
  const pageLabel = `out/${page}`;

  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
  const hashLinks = new Set(
    [...html.matchAll(/href="#([^"]+)"/g)].map((match) => decodeUrl(match[1])).filter(Boolean),
  );

  for (const id of hashLinks) {
    if (!ids.has(id)) {
      failures.push(`Hash link target is missing on ${pageLabel}: #${id}`);
    } else {
      checkedHashLinks += 1;
    }
  }

  const absoluteUrls = new Map();
  const hrefs = [];

  for (const match of html.matchAll(/(?:src|href)="(\/[^"#]*)"/g)) {
    const raw = match[1];
    if (raw.startsWith("//")) continue;
    const withoutSuffix = raw.split(/[?#]/, 1)[0];
    const decoded = decodeUrl(withoutSuffix);

    if (!decoded) {
      failures.push(`URL cannot be decoded on ${pageLabel}: ${raw}`);
      continue;
    }

    absoluteUrls.set(decoded, raw);
    if (match[0].startsWith("href=")) hrefs.push(decoded);
  }

  const nextMarker = "/_next/";
  const firstNextAsset = [...absoluteUrls.keys()].find((reference) =>
    reference.includes(nextMarker),
  );

  if (!firstNextAsset) {
    failures.push(`No /_next/ asset references were found in ${pageLabel}`);
  } else {
    const pageBasePath = firstNextAsset.slice(0, firstNextAsset.indexOf(nextMarker)).replace(/\/$/, "");

    if (basePath === null) {
      basePath = pageBasePath;
    }

    if (pageBasePath !== expectedBasePath) {
      failures.push(
        `Exported basePath on ${pageLabel} is "${pageBasePath || "(root)"}", expected "${expectedBasePath || "(root)"}". Check NEXT_PUBLIC_BASE_PATH, GITHUB_REPOSITORY and the build command.`,
      );
    }
  }

  for (const decoded of absoluteUrls.keys()) {
    const resolved = resolveOutputFile(decoded);

    if (resolved.error) {
      failures.push(`${resolved.error} (on ${pageLabel})`);
    } else {
      checkedUrls += 1;
    }
  }

  if (page === "index.html") {
    hrefs.forEach((href) => homeHrefs.add(href));
  }

  check(/<html[^>]+lang="zh-CN"/.test(html), `The document language should be "zh-CN": ${pageLabel}`);
  check(/<main[\s>]/.test(html), `The document is missing a <main> landmark: ${pageLabel}`);
  check((html.match(/<h1[\s>]/g) ?? []).length === 1, `The document should contain exactly one <h1>: ${pageLabel}`);
  check(!html.includes("Create Next App"), `Default create-next-app metadata is still present: ${pageLabel}`);
  check(!html.includes("Hello world"), `Default create-next-app page copy is still present: ${pageLabel}`);
  checkedPages += 1;
}

for (const route of ["about", "now", "writing", "fun", "contact"]) {
  const expectedHref = `${expectedBasePath}/${route}/`;
  const found = [...homeHrefs].some(
    (href) => href === expectedHref || href === expectedHref.replace(/\/$/, ""),
  );

  if (!found) {
    failures.push(`Home page navigation link is missing: ${expectedHref}`);
  }
}

notes.push(`basePath: ${basePath || "(root)"} (expected: ${expectedBasePath || "(root)"})`);
notes.push(`checked pages: ${checkedPages}`);
notes.push(`checked URLs: ${checkedUrls}`);
notes.push(`checked hash links: ${checkedHashLinks}`);

if (failures.length > 0) {
  process.stderr.write("Static export check failed:\n");
  process.stderr.write(`${failures.map((failure) => `- ${failure}`).join("\n")}\n`);
  process.exit(1);
}

process.stdout.write("Static export check passed.\n");
for (const note of notes) process.stdout.write(`  ${note}\n`);
