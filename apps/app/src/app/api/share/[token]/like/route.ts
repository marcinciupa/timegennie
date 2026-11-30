import { NextResponse } from "next/server";
import { currentUserId } from "@/lib/auth";
import { setLike } from "@/lib/explore";
import { SHARE_ID } from "@/lib/share";

// A heart on a shared creation (#T1553): PUT gives it, DELETE takes it back. One per account, so it needs one: the
// pages open the sign-in window for a visitor instead of calling this. Both answer with the new total.

type Ctx = { params: Promise<{ token: string }> };

async function set(ctx: Ctx, on: boolean) {
  const { token } = await ctx.params;
  if (!SHARE_ID.test(token)) return NextResponse.json({ error: "This link no longer works." }, { status: 404 });
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "Sign in to like this." }, { status: 401 });
  const r = await setLike(userId, token, on);
  if (!r) return NextResponse.json({ error: "This link no longer works." }, { status: 404 });
  return NextResponse.json(r);
}

export const PUT = (_req: Request, ctx: Ctx) => set(ctx, true);
export const DELETE = (_req: Request, ctx: Ctx) => set(ctx, false);
