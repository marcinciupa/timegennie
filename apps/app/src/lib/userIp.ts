import "server-only";
import { BlockList, isIPv4 } from "node:net";
import { prisma } from "./prisma";

// The IP addresses an account is used from, for staff in the admin panel (who is who, one person with many accounts).
// Privacy Policy, sections 2, 3 and 10: noted at sign-in and while the app is open, each with the first and last time
// it was seen; deleted 12 months after it was last seen (lib/retention.ts) and with the account.
// The app asks /api/me every few seconds while a job runs, so the last-seen time moves at most every 10 minutes.
const REFRESH_MS = 10 * 60_000;

// An address of this server or the Docker network says nothing about the person: a request that did not come through nginx
// (Next fills X-Forwarded-For with the socket address when it is missing), or the landing asking the app.
const internal = new BlockList();
for (const [net, bits] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.168.0.0", 16]] as const) internal.addSubnet(net, bits, "ipv4");
for (const [net, bits] of [["::", 127], ["fc00::", 7], ["fe80::", 10]] as const) internal.addSubnet(net, bits, "ipv6");
const isInternal = (ip: string) => internal.check(ip, isIPv4(ip) ? "ipv4" : "ipv6");

/** Never fails: an address is not a reason to refuse a sign-in or a page. */
export async function noteIp(userId: string, ip: string | null): Promise<void> {
  if (!ip || isInternal(ip)) return;
  try {
    const now = new Date();
    const moved = await prisma.userIp.updateMany({ where: { userId, ip, lastSeenAt: { lt: new Date(now.getTime() - REFRESH_MS) } }, data: { lastSeenAt: now } });
    if (moved.count) return;
    await prisma.userIp.createMany({ data: [{ userId, ip, firstSeenAt: now, lastSeenAt: now }], skipDuplicates: true });
  } catch (e) {
    console.error("[ip] not noted:", (e as Error).message);
  }
}
