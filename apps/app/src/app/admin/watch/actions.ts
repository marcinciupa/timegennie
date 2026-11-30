"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { panelActor } from "@/lib/admin";
import { OpError } from "@/lib/opError";
import { runPriceWatch } from "@/lib/priceWatch";

// The Price watch page: the same measurement as the daily one and the API's, asked for by hand.

const PAGE = "/admin/watch";

export async function measureNow() {
  const a = await panelActor();
  if (!a) throw new Error("Not allowed");
  let msg: string;
  try {
    const row = await runPriceWatch(a.email, a);
    const said = [row.alarms ? `${row.alarms} need${row.alarms === 1 ? "s" : ""} a look now` : null, row.warnings ? `${row.warnings} worth a look` : null].filter(Boolean).join(", ");
    msg = `Measured: ${row.data.lines.length} prices and ${row.data.models?.length ?? "no"} models. ${row.changes ? `${row.changes} new since the day before` : "Nothing new since the day before"}${said ? `; ${said}` : ""}.${row.data.incomplete ? " deAPI did not answer for part of it: measure again in a while." : ""}`;
  } catch (e) {
    const why = e instanceof OpError ? e.message : /deAPI|fetch failed/i.test((e as Error).message ?? "") ? "The platform did not answer. Nothing was kept." : null;
    if (!why) throw e;
    redirect(`${PAGE}?err=${encodeURIComponent(why)}`);
  }
  revalidatePath(PAGE);
  redirect(`${PAGE}?msg=${encodeURIComponent(msg)}`);
}
