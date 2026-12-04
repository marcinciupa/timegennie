import "server-only";
import { expireDueCredits, sendExpiryReminders } from "./credits";
import { recountLikes, tidyExplore } from "./explore";
import { sendPendingReceipts } from "./payments";
import { prisma } from "./prisma";

// Retention promised in the Privacy Policy (timegennie.app/privacy). Runs once a day from the job poller.
// - sign-in links: purged 24 h after they expire
// - connector (OAuth) codes and tokens: purged 30 days after they expire or are revoked
// - reports: the IP code (only for the 5-an-hour limit and duplicate check) goes a day after the decision, or after
//   12 months if a report stays open; reporter's email, name and free text go 12 months after the decision
// - staff action log: 24 months
// - IP addresses an account was used from: 12 months after each was last seen (lib/userIp.ts)
// - repeat protection for admin API writes: 7 days
const DAY = 86_400_000;

export async function purgeExpired(now = new Date()) {
  const t = now.getTime();
  const [links, codes, tokens, reports, ips, staff, addresses] = await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { expires: { lt: new Date(t - DAY) } } }),
    prisma.oAuthCode.deleteMany({ where: { expiresAt: { lt: new Date(t - 30 * DAY) } } }),
    prisma.oAuthToken.deleteMany({
      where: { OR: [{ expiresAt: { lt: new Date(t - 30 * DAY) } }, { revokedAt: { lt: new Date(t - 30 * DAY) } }] },
    }),
    prisma.shareReport.updateMany({
      where: { resolvedAt: { lt: new Date(t - 365 * DAY) }, OR: [{ email: { not: null } }, { ipHash: { not: null } }, { details: { not: null } }, { name: { not: null } }] },
      data: { email: null, ipHash: null, details: null, name: null },
    }),
    prisma.shareReport.updateMany({
      where: { ipHash: { not: null }, OR: [{ resolvedAt: { lt: new Date(t - DAY) } }, { createdAt: { lt: new Date(t - 365 * DAY) } }] },
      data: { ipHash: null },
    }),
    prisma.adminLog.deleteMany({ where: { createdAt: { lt: new Date(t - 730 * DAY) } } }),
    prisma.userIp.deleteMany({ where: { lastSeenAt: { lt: new Date(t - 365 * DAY) } } }),
  ]);
  await prisma.adminIdempotency.deleteMany({ where: { createdAt: { lt: new Date(t - 7 * DAY) } } });
  // Not personal data (counts per kind and day, lib/email/stats.ts), so not in the list above: a year and a bit for Admin → Emails.
  await prisma.emailStat.deleteMany({ where: { day: { lt: new Date(t - 400 * DAY) } } });
  const n = links.count + codes.count + tokens.count + reports.count + ips.count + staff.count + addresses.count;
  if (n)
    console.log(
      `[retention] purged: ${links.count} sign-in links, ${codes.count} OAuth codes, ${tokens.count} OAuth tokens, ${reports.count} old reports, ${ips.count} report IP codes, ${staff.count} staff log entries, ${addresses.count} account IP addresses`,
    );
}

let last = 0;
export async function purgeDaily() {
  if (Date.now() - last < DAY) return;
  last = Date.now();
  await purgeExpired().catch((e) => console.error("[retention] failed:", (e as Error).message));
  // Explore (#T1553): what an image from before it may have left behind (it runs when the app starts, too), then the
  // totals of hearts against their rows, so one that drifted is right again within a day.
  await tidyExplore()
    .then((n) => n && console.log(`[explore] ${n} rows put right: off Explore without a link, or hearts of an earlier link`))
    .catch((e) => console.error("[explore] tidy failed:", (e as Error).message));
  await recountLikes()
    .then((n) => n && console.log(`[explore] ${n} like totals put right`))
    .catch((e) => console.error("[explore] recount failed:", (e as Error).message));
  await expireDueCredits()
    .then((n) => n && console.log(`[credits] expired ${n} credits`))
    .catch((e) => console.error("[credits] expiry failed:", (e as Error).message));
  // Not awaited: sending email must not hold up the job loop.
  void sendExpiryReminders()
    .then((n) => n && console.log(`[credits] sent ${n} expiry reminders`))
    .catch((e) => console.error("[credits] reminders failed:", (e as Error).message));
  void sendPendingReceipts()
    .then((n) => n && console.log(`[payments] sent ${n} delayed confirmations`))
    .catch((e) => console.error("[payments] confirmations failed:", (e as Error).message));
}
