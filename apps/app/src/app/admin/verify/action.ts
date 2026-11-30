"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminState, clientIp } from "@/lib/admin";
import { passSecondFactor } from "@/lib/adminFactor";

export async function submitCode(form: FormData) {
  const s = await adminState();
  if (!s) throw new Error("Not allowed");
  const r = await passSecondFactor(s, String(form.get("code") ?? ""), clientIp(await headers()));
  if (!r.ok) redirect(`/admin/verify?err=${encodeURIComponent(r.error)}`);
  redirect("/admin");
}
