#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const outDir = path.join(root, "out");
const indexPath = path.join(outDir, "index.html");
const notFoundPath = path.join(outDir, "404.html");
const failures = [];
const notes = [];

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

if (!fs.existsSync(outDir) || !fs.statSync(outDir).isDirectory()) {
  process.stderr.write("Static export check failed: out/ does not exist. Run `pnpm build` first.\n");
  process.exit(1);
}

check(fs.existsSync(indexPath), "out/index.html is missing");
check(fs.existsSync(notFoundPath), "out/404.html is missing");

if (failures.length > 0) {
  process.stderr.write(`${failures.map((failure) => `- ${failure}`).join("\n")}\n`);
  process.exit(1);
}

const html = readText(indexPath);

// Resolve the basePath from the generated asset URLs, compare it with the
// expected value, then make sure every absolute asset reference is served
// from an existing file under out/.
const absoluteReferences = new Set();

for (const match of html.matchAll(/(?:src|href)="(\/[^"#]*)"/g)) {
  absoluteReferences.add(match[1].split(/[?#]/, 1)[0]);
}

const nextMarker = "/_next/";
const firstNextAsset = [...absoluteReferences].find((reference) =>
  reference.includes(nextMarker),
);
const basePath = firstNextAsset
  ? firstNextAsset.slice(0, firstNextAsset.indexOf(nextMarker)).replace(/\/$/, "")
  : "";
const expectedBasePath = getExpectedBasePath(process.env);

check(Boolean(firstNextAsset), "No /_next/ asset references were found in out/index.html");
check(
  basePath === expectedBasePath,
  `Exported basePath "${basePath || "(root)"}" does not match expected "${expectedBasePath || "(root)"}". Check NEXT_PUBLIC_BASE_PATH, GITHUB_REPOSITORY and the build command.`,
);

let checkedAssets = 0;

for (const reference of absoluteReferences) {
  let decoded;

  try {
    decoded = decodeURIComponent(reference);
  } catch {
    failures.push(`Asset URL cannot be decoded: ${reference}`);
    continue;
  }

  if (expectedBasePath) {
    if (decoded !== expectedBasePath && !decoded.startsWith(`${expectedBasePath}/`)) {
      failures.push(`Asset is outside the expected basePath ${expectedBasePath}: ${decoded}`);
      continue;
    }
  }

  const relativeUrl = expectedBasePath ? decoded.slice(expectedBasePath.length) : decoded;
  const relativeFile = relativeUrl.replace(/^\/+/, "") || "index.html";
  const filePath = path.resolve(outDir, relativeFile);
  const insideOut = filePath === outDir || filePath.startsWith(`${outDir}${path.sep}`);

  if (!insideOut) {
    failures.push(`Asset escapes out/: ${decoded}`);
    continue;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    failures.push(`Referenced asset does not exist: ${decoded}`);
    continue;
  }

  checkedAssets += 1;
}

// Hash navigation must point at an element that exists in the exported HTML.
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]));
const hashLinks = new Set(
  [...html.matchAll(/href="#([^"]+)"/g)].map((match) => decodeURIComponent(match[1])),
);
let checkedHashLinks = 0;

for (const id of hashLinks) {
  if (!ids.has(id)) {
    failures.push(`Hash link target is missing: #${id}`);
  } else {
    checkedHashLinks += 1;
  }
}

check(/<html[^>]+lang="zh-CN"/.test(html), 'The document language should be set to "zh-CN"');
check(/<main[\s>]/.test(html), "The document is missing a <main> landmark");
check((html.match(/<h1[\s>]/g) ?? []).length === 1, "The document should contain exactly one <h1>");
check(!html.includes("Create Next App"), "Default create-next-app metadata is still present");
check(!html.includes("Hello world"), "Default create-next-app page copy is still present");

notes.push(`basePath: ${basePath || "(root)"} (expected: ${expectedBasePath || "(root)"})`);
notes.push(`checked assets: ${checkedAssets}`);
notes.push(`checked hash links: ${checkedHashLinks}`);

if (failures.length > 0) {
  process.stderr.write("Static export check failed:\n");
  process.stderr.write(`${failures.map((failure) => `- ${failure}`).join("\n")}\n`);
  process.exit(1);
}

process.stdout.write("Static export check passed.\n");
for (const note of notes) process.stdout.write(`  ${note}\n`);
