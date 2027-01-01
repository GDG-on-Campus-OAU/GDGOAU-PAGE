// Stops the dev server and the build if a source file hides code: a very long line, or text pushed
// far off screen by spaces. That is how malware got into vite.config.js.
// Usage: node scripts/check-hidden-code.mjs [files...]   (no files = every tracked or new source file)
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const MAX_LINE = 1500;
const CODE = /\.(m?js|cjs|jsx|tsx?|json|html|css)$/;
const SKIP = new Set(["node_modules", "dist", ".git", ".claude", ".wrangler"]);

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (SKIP.has(entry.name)) return [];
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });

const listFiles = () => {
  try {
    return execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n");
  } catch {
    return walk("."); // no git here, such as some build machines
  }
};

const named = process.argv.slice(2);
const files = named.length ? named : listFiles().filter((f) => CODE.test(f) && !f.endsWith("package-lock.json") && existsSync(f));
const problems = [];
for (const file of files) {
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    if (line.length > MAX_LINE) problems.push(`${file}:${i + 1} has a line of ${line.length} characters`);
    else if (/\S[ \t]{100,}\S/.test(line)) problems.push(`${file}:${i + 1} has text hidden after a long gap`);
  });
}

// Values in wrangler.json are public. Keys belong in Cloudflare: wrangler secret put NAME
for (const file of files.filter((f) => f.endsWith("wrangler.json"))) {
  for (const name of Object.keys(JSON.parse(readFileSync(file, "utf8")).vars ?? {})) {
    if (/SECRET|TOKEN|PASSWORD|API_KEY/i.test(name)) problems.push(`${file} has ${name} in public view. Store it with: wrangler secret put`);
  }
}

if (problems.length) {
  console.error(`Stopped. Do not run or deploy this project until someone has looked:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`No hidden code or public keys in ${files.length} files.`);
