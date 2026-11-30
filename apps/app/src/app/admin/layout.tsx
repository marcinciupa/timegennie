import { notFound } from "next/navigation";
import { adminState } from "@/lib/admin";
import { watchState } from "@/lib/priceWatch";
import { prisma } from "@/lib/prisma";
import { TabStrip } from "@/components/TabBar";
import { AdminChrome } from "./AdminChrome";
import { AdminNav } from "./AdminNav";

export const metadata = { title: "Admin | TimeGennie", robots: { index: false } };
export const dynamic = "force-dynamic";

// Not an admin → the page does not exist (404), so the panel is not advertised.
// Layout mirrors Create: the shared Header, the second-level tab strip with the sections, then the page.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await adminState();
  if (!admin) notFound();
  // Before the second factor there is nothing but the code form: no menu, no counts. Each page sends you to it on its own.
  if (!admin.verified) return <main className="mx-auto w-full min-w-0 max-w-[1240px] px-4 pb-24 pt-8 sm:px-8">{children}</main>;
  // A red dot on System when jobs hang for over 15 minutes.
  const stuck = await prisma.generation.count({
    where: { status: { in: ["QUEUED", "PROCESSING", "SAVING"] }, createdAt: { lt: new Date(Date.now() - 15 * 60_000) } },
  });
  const reports = await prisma.shareReport.count({ where: { resolvedAt: null } });
  // A red dot on Price watch when the last measurement found something to fix, or the daily one stopped running.
  const watch = await watchState().catch(() => null);
  return (
    <>
      <AdminChrome />
      <TabStrip>
        <AdminNav alert={stuck > 0} reports={reports} watch={!!watch && (watch.stale || (watch.last?.alarms ?? 0) > 0)} />
      </TabStrip>
      <main className="mx-auto w-full min-w-0 max-w-[1400px] px-4 pb-24 pt-6 sm:px-6">{children}</main>
    </>
  );
}
