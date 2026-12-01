// Copies the version from package.json into the other files that carry it.
// Runs automatically as npm's "version" hook, so one command bumps everything:
//   npm version 0.2.0        (or: patch, minor, major)
// npm itself updates package.json and package-lock.json; this script does
// src-tauri/tauri.conf.json, src-tauri/Cargo.toml and src-tauri/Cargo.lock.
// It edits each file in place with a targeted replace (no reformatting), and
// stops with an error if a pattern isn't found, rather than half-updating.
import { readFileSync, writeFileSync } from "node:fs";

const version = JSON.parse(readFileSync("package.json", "utf8")).version;
if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version)) {
  console.error(`sync-version: "${version}" doesn't look like a version`);
  process.exit(1);
}

const targets = [
  // first "version" key = the top-level one
  ["src-tauri/tauri.conf.json", /("version"\s*:\s*)"[^"]*"/],
  // first `version = ` line = the one under [package]
  ["src-tauri/Cargo.toml", /^(version\s*=\s*)"[^"]*"/m],
  // our own crate's entry in the lockfile
  ["src-tauri/Cargo.lock", /(name = "spektro_photo"\r?\nversion = )"[^"]*"/],
];

for (const [file, pattern] of targets) {
  const text = readFileSync(file, "utf8");
  if (!pattern.test(text)) {
    console.error(`sync-version: couldn't find the version in ${file}`);
    process.exit(1);
  }
  writeFileSync(file, text.replace(pattern, `$1"${version}"`));
  console.log(`sync-version: ${file} → ${version}`);
}
