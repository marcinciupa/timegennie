// The second factor of the admin panel, set up only here on the server: an email could be read by whoever took over the mailbox.
//   docker compose exec app node scripts/admin-2fa.mjs enroll you@example.com     prints a setup key for the authenticator app
//   docker compose exec app node scripts/admin-2fa.mjs reset you@example.com      for a lost phone; then enroll again
//   docker compose exec app node scripts/admin-2fa.mjs list
import { createCipheriv, createHash, randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const [cmd, emailArg] = process.argv.slice(2);
const email = (emailArg ?? "").trim().toLowerCase();
const die = (msg) => {
  console.error(msg);
  process.exit(1);
};
const appSecret = process.env.NEXTAUTH_SECRET;
if (!appSecret) die("NEXTAUTH_SECRET is not set");

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function base32(buf) {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const b of buf) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += BASE32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
    value &= (1 << bits) - 1;
  }
  if (bits > 0) out += BASE32[(value << (5 - bits)) & 31];
  return out;
}
function encrypt(plain) {
  const key = createHash("sha256").update(`${appSecret}:admin-2fa`).digest();
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString("base64url")).join(".");
}

const prisma = new PrismaClient();
const log = (action) => prisma.adminLog.create({ data: { adminEmail: email, action, target: email, actor: "server" } });
try {
  if (cmd === "list") {
    for (const r of await prisma.adminTotp.findMany()) console.log(r.email, r.createdAt.toISOString().slice(0, 10), r.lockedUntil ? "locked" : "");
  } else if (cmd === "enroll") {
    const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (!admins.includes(email)) die("That address is not on ADMIN_EMAILS");
    if (await prisma.adminTotp.findUnique({ where: { email } })) die("Already set up. Use reset first if the phone is lost.");
    const secret = base32(randomBytes(20));
    await prisma.adminTotp.create({ data: { email, secretEnc: encrypt(secret) } });
    await log("admin.2fa-enroll");
    console.log(`Setup key (type it into the authenticator app, then forget it):\n${secret}\n`);
    console.log(`Or as a link: otpauth://totp/TimeGennie%20admin:${encodeURIComponent(email)}?secret=${secret}&issuer=TimeGennie%20admin&digits=6&period=30`);
  } else if (cmd === "reset") {
    const r = await prisma.adminTotp.deleteMany({ where: { email } });
    if (!r.count) die("Nothing set up for that address");
    await log("admin.2fa-reset");
    console.log("Removed. Enroll again to set up a new phone.");
  } else {
    die("Use: admin-2fa.mjs enroll <email> | reset <email> | list");
  }
} finally {
  await prisma.$disconnect();
}
