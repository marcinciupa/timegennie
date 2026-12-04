import { isIP } from "node:net";

// nginx overwrites X-Forwarded-For with the address it sees (/etc/nginx/sites-available/timegennie.app), so the header holds
// exactly one address and a visitor cannot choose it.
export function clientIp(h: { get(name: string): string | null }): string | null {
  const v = h.get("x-forwarded-for")?.trim().replace(/^::ffff:/i, "");
  return v && isIP(v) ? v : null;
}
