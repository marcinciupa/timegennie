// Admins are listed by email in ADMIN_EMAILS (comma-separated). No admin flag in the database,
// so a leaked database row cannot make anyone an admin.
// No imports on purpose: job planning (lib/jobs.ts) asks it, and lib/admin.ts brings sessions and next-auth along.
export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const list = (process.env.ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  return list.includes(email.toLowerCase());
}
