// npm test: every test script against a fresh test database. DATABASE_URL must name a database with "test" in its
// name, because the database is wiped first (prisma migrate reset), so every run starts from the same state.
//   DATABASE_URL=postgresql://timegennie:timegennie_local@localhost:5493/timegennie_test npm test
import { execFileSync } from "node:child_process";

const url = process.env.DATABASE_URL ?? "";
if (!/\/[^/?]*test[^/?]*(\?|$)/.test(url)) {
  console.error('DATABASE_URL must point at a test database whose name contains "test", e.g.');
  console.error("  postgresql://timegennie:timegennie_local@localhost:5493/timegennie_test");
  process.exit(1);
}

const run = (args) => execFileSync("npx", args, { stdio: "inherit" });
run(["prisma", "migrate", "reset", "--force", "--skip-seed", "--skip-generate"]);
for (const name of (process.env.TESTS ?? "emails,credits,payments,allowance,admin-google").split(",")) {
  console.log(`\n# test-${name}`);
  // scripts/tsconfig.test.json swaps "server-only" for a stub: the real package throws outside a Next.js server
  run(["tsx", "--tsconfig", "scripts/tsconfig.test.json", `scripts/test-${name}.ts`]);
}
