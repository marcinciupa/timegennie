// Makes or lists admin API keys from the server, for when nobody is at the panel. The key is printed once.
//   docker compose exec app node scripts/admin-key.mjs create --owner you@example.com --name "Claude" --scopes read,draft --ip 203.0.113.7 --days 90
//   docker compose exec app node scripts/admin-key.mjs list
// Anyone who can run this already holds the server, so it asks for nothing more. Single addresses only here; the panel takes ranges too.
import { createHash, randomBytes } from "node:crypto";
import { isIP } from "node:net";
import { PrismaClient } from "@prisma/client";

const SCOPES = ["read", "read:prompts", "write:users", "write:credits", "write:generations", "draft", "publish"];
const args = process.argv.slice(2);
const cmd = args.shift();
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const die = (msg) => {
  console.error(msg);
  process.exit(1);
};

const prisma = new PrismaClient();
try {
  if (cmd === "list") {
    const rows = await prisma.adminApiKey.findMany({ orderBy: { createdAt: "desc" } });
    for (const k of rows) console.log([k.prefix, k.name, k.scopes.join(","), k.ipAllow.join(","), k.expiresAt.toISOString().slice(0, 10), k.revokedAt ? "revoked" : "live", k.ownerEmail].join("  "));
  } else if (cmd === "create") {
    const owner = (opt("owner") ?? "").toLowerCase();
    const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (!admins.includes(owner)) die("--owner must be an address on ADMIN_EMAILS");
    const name = (opt("name") ?? "").trim().slice(0, 60);
    if (!name) die("--name is needed");
    const scopes = (opt("scopes") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    if (!scopes.length || scopes.some((s) => !SCOPES.includes(s))) die(`--scopes takes a comma-separated list of: ${SCOPES.join(", ")}`);
    const ips = (opt("ip") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    if (!ips.length || ips.some((ip) => !isIP(ip))) die("--ip takes one or more single addresses, comma-separated");
    const days = Number(opt("days") ?? 90);
    if (!Number.isInteger(days) || days < 1 || days > 365) die("--days takes 1 to 365");
    const value = `gtk_admin_${randomBytes(32).toString("base64url")}`;
    const expiresAt = new Date(Date.now() + days * 86_400_000);
    const row = await prisma.adminApiKey.create({
      data: { name, prefix: value.slice(0, 16), keyHash: createHash("sha256").update(value).digest("hex"), scopes, ipAllow: ips, ownerEmail: owner, expiresAt },
    });
    await prisma.adminLog.create({ data: { adminEmail: owner, action: "key.create", target: row.id, actor: "server", data: { name, scopes, ipAllow: ips, days } } });
    console.log(value);
  } else {
    die("Use: admin-key.mjs create --owner … --name … --scopes … --ip … [--days 90] | list");
  }
} finally {
  await prisma.$disconnect();
}
