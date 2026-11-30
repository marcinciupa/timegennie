import { redirect } from "next/navigation";
import { currentUserId } from "@/lib/auth";
import { googlePicture, pictureVersion } from "@/lib/avatar";
import { connectionsOf } from "@/lib/connections";
import { longDate } from "@/lib/credits";
import { prisma } from "@/lib/prisma";
import { ProfilePage } from "./ProfilePage";

export const metadata = { title: "Profile | TimeGennie" };
export const dynamic = "force-dynamic";

// Profile (#T1482, Patryk 10.11: "brakuje nam zakładki profil (…) nie mogę wyedytować sobie nika"): the nickname and
// picture shared pages show, the emails we send, and the account.
export default async function Page() {
  const userId = await currentUserId();
  if (!userId) redirect("/login?callbackUrl=%2Fprofile");
  const u = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { email: true, name: true, image: true, nickname: true, useGooglePicture: true, showOnShares: true, createdAt: true, accounts: { select: { provider: true } } },
  });
  return (
    <ProfilePage
      initial={{
        email: u.email,
        firstName: u.name?.trim().split(/\s+/)[0] || null,
        nickname: u.nickname,
        useGooglePicture: u.useGooglePicture,
        showOnShares: u.showOnShares,
        // The Google picture stays on offer when they chose the letter, so they can switch back.
        googlePicture: googlePicture(u.image) ? `/api/me/avatar?v=${pictureVersion(u.image!)}` : null,
        google: u.accounts.some((a) => a.provider === "google"),
        joined: longDate(u.createdAt),
        connections: (await connectionsOf(userId)).map((c) => ({ ...c, lastUsed: longDate(new Date(c.lastAt)) })),
      }}
    />
  );
}
