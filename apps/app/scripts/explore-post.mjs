// TimeGennie's own posts on Explore (Patryk 12.11.2026: "dodaj jako TimeGennie"). A job that staff ran (a model sample, or an
// admin's own creation) is posted as TimeGennie: Public, with a title of its own, its maker shown as TimeGennie and the words
// that made it on its page. Only here on the server: what TimeGennie says in its own name is not a button for an API key.
// A posted job is moved to TimeGennie's own account (id "timegennie": no email, so nobody signs in as it), so the posts do not
// hang on one person's account. A link that account already has is kept when it is made a post: its address and its
// hearts stay.
//   docker compose exec app node scripts/explore-post.mjs post <generation id> "<title>"   post it, or change its title
//   docker compose exec app node scripts/explore-post.mjs unpost <generation id>           take it down (the link ends)
//   docker compose exec app node scripts/explore-post.mjs list                             what TimeGennie has posted
// Every post and unpost is in the staff action log (Admin → Log), as done by "server".
import { randomInt } from "node:crypto";
import { PrismaClient } from "@prisma/client";

const [cmd, id, ...rest] = process.argv.slice(2);
const die = (msg) => {
  console.error(msg);
  process.exit(1);
};
const prisma = new PrismaClient();
const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const newShareId = () => Array.from({ length: 10 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
const base = (process.env.NEXTAUTH_URL || "").replace(/\/$/, "");
const log = (action, target, data) => prisma.adminLog.create({ data: { adminEmail: "server", actor: "server", action, target, data } });
// TimeGennie's own account. Its nickname is the one no person can pick (lib/nickname.ts refuses anything with "timegennie").
const TIMEGENNIE = "timegennie";
const timegennieAccount = () => prisma.user.upsert({ where: { id: TIMEGENNIE }, update: {}, create: { id: TIMEGENNIE, name: "TimeGennie", nickname: "TimeGennie", showOnShares: true, useGooglePicture: false } });

/** A title a search result and a tile can carry: plain words, 3 to 80 characters, no line breaks or markup. */
function cleanTitle(input) {
  const t = String(input ?? "").normalize("NFC").replace(/\s+/g, " ").trim();
  if ([...t].length < 3 || [...t].length > 80) die("The title: 3 to 80 characters.");
  if (/[<>\u0000-\u001f\u007f‎‏‪-‮]/.test(t)) die("The title: plain words, no markup or control characters.");
  return t;
}

try {
  if (cmd === "list") {
    const rows = await prisma.generation.findMany({ where: { official: true }, orderBy: { listedAt: "desc" }, select: { id: true, shareId: true, publicTitle: true, listedAt: true, likeCount: true, shareViews: true, kind: true } });
    for (const g of rows) console.log(`${g.id}  ${base}/s/${g.shareId}  ${g.listedAt ? "Public" : "Link only"}  ${g.likeCount} likes  ${g.shareViews} views  ${g.kind}  ${g.publicTitle ?? ""}`);
    console.log(`${rows.length} posted by TimeGennie`);
  } else if (cmd === "post") {
    if (!id) die('Usage: explore-post.mjs post <generation id> "<title>"');
    const title = cleanTitle(rest.join(" "));
    const g = await prisma.generation.findUnique({ where: { id }, include: { user: { select: { email: true, blockedAt: true } } } });
    if (!g) die("No such generation.");
    // TimeGennie speaks only with what its own staff made (or what is already its own): never with a person's creation.
    const own = g.userId === TIMEGENNIE;
    if (!own && (!g.user.email || !admins.includes(g.user.email.toLowerCase()))) die("Not a job of the staff: only an admin's own job or sample can be posted as TimeGennie.");
    if (g.user.blockedAt) die("That account is suspended.");
    if (g.status !== "DONE" || !g.resultPath || g.removedAt) die("Only a finished job with its file can be posted.");
    if (g.shareBlockedAt || g.exploreBlockedAt) die("Sharing was turned off for this one after a review.");
    if (g.shareId && !own) die("It is shared already, as its owner's own. End that link first.");
    if (g.official) {
      await prisma.generation.update({ where: { id }, data: { publicTitle: title } });
      await log("explore.post-title", id, { title, shareId: g.shareId });
      console.log(`title changed  ${base}/s/${g.shareId}  ${title}`);
    } else if (g.shareId) {
      // TimeGennie's own link from before it was a post: the same address and the same hearts, now with its title and words.
      const now = new Date();
      await prisma.generation.update({ where: { id }, data: { official: true, publicTitle: title, listedAt: g.listedAt ?? now } });
      await log("explore.post", id, { title, shareId: g.shareId, kept: true });
      console.log(`posted  ${base}/s/${g.shareId}  ${title}`);
    } else {
      await timegennieAccount();
      const now = new Date();
      let shareId = null;
      for (let attempt = 0; attempt < 3 && !shareId; attempt++) {
        const candidate = newShareId();
        try {
          // Only while there is no link: two runs at once end with one post.
          const r = await prisma.generation.updateMany({
            where: { id, shareId: null, shareBlockedAt: null, exploreBlockedAt: null, removedAt: null },
            data: { userId: TIMEGENNIE, shareId: candidate, sharedAt: now, listedAt: now, shareViews: 0, likeCount: 0, official: true, publicTitle: title },
          });
          if (!r.count) die("It changed while this ran. Look at it again.");
          shareId = candidate;
        } catch (e) {
          if (e?.code !== "P2002") throw e; // the id is taken: draw another
        }
      }
      if (!shareId) die("Could not make a link. Try again.");
      await prisma.like.deleteMany({ where: { generationId: id } });
      await log("explore.post", id, { title, shareId, from: own ? undefined : g.userId });
      console.log(`posted  ${base}/s/${shareId}  ${title}`);
    }
  } else if (cmd === "unpost") {
    if (!id) die("Usage: explore-post.mjs unpost <generation id>");
    const g = await prisma.generation.findUnique({ where: { id }, select: { official: true, shareId: true, publicTitle: true } });
    if (!g) die("No such generation.");
    if (!g.official) die("TimeGennie did not post that one.");
    // The creation's row first, its hearts after: a heart on its way waits for the row and then finds no link.
    await prisma.$transaction([
      prisma.generation.update({ where: { id }, data: { shareId: null, sharedAt: null, shareViews: 0, listedAt: null, likeCount: 0, official: false, publicTitle: null } }),
      prisma.like.deleteMany({ where: { generationId: id } }),
    ]);
    await log("explore.unpost", id, { title: g.publicTitle, shareId: g.shareId });
    console.log(`taken down  ${id}`);
  } else {
    die('Usage: explore-post.mjs post <generation id> "<title>" | unpost <generation id> | list');
  }
} finally {
  await prisma.$disconnect();
}
