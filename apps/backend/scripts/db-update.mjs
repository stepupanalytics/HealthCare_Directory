// Generate a migration from src/db/schema.ts, then apply all pending migrations.
//
//   npm run db:update                 → migration gets a random name
//   npm run db:update -- add_reviews  → drizzle/00NN_add_reviews.sql
//
// If the schema has no changes, generate creates nothing and migrate just applies
// anything still pending.
import { spawnSync } from "node:child_process";

const name = process.argv[2];
if (name && !/^[a-z0-9_]+$/.test(name)) {
  console.error(`Migration name must be lowercase letters, digits and underscores: "${name}"`);
  process.exit(1);
}

function run(args) {
  console.log(`\n> drizzle-kit ${args.join(" ")}`);
  const result = spawnSync("npx", ["drizzle-kit", ...args], { stdio: "inherit", shell: true });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run(name ? ["generate", "--name", name] : ["generate"]);
run(["migrate"]);
