/**
 * .env.local を process.env より優先して next dev を起動する。
 * （シェルに残った NEXT_PUBLIC_*=https://example.supabase.co で上書きされる事故防止）
 */
import { readFileSync, existsSync } from "node:fs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const envPath = join(root, ".env.local");
const env = { ...process.env };

for (const key of Object.keys(env)) {
  if (key.startsWith("NEXT_PUBLIC_")) delete env[key];
}

if (!existsSync(envPath)) {
  console.error("missing .env.local");
  process.exit(1);
}

for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
  if (!line || line.trim().startsWith("#")) continue;
  const i = line.indexOf("=");
  if (i < 0) continue;
  const k = line.slice(0, i).trim();
  const v = line.slice(i + 1).trim();
  env[k] = v;
}

if ((env.NEXT_PUBLIC_SUPABASE_URL || "").includes("example.supabase")) {
  console.error("refusing example.supabase.co — fix web/.env.local");
  process.exit(1);
}

console.log("using SUPABASE_URL=", env.NEXT_PUBLIC_SUPABASE_URL);

const child = spawn("npx", ["next", "dev", "--turbopack"], {
  cwd: root,
  env,
  stdio: "inherit",
  shell: true,
});

child.on("exit", (code) => process.exit(code ?? 0));
