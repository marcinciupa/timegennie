import { googlePicture, pictureVersion } from "./avatar";

// Profile (#T1482): which picture a person's own screens show, and who made a shared creation, as its public page says.

type PictureChoice = { image: string | null; useGooglePicture: boolean };

/** The person's own picture link in the app, or null for the letter. */
export const ownPicture = (u: PictureChoice) => (u.useGooglePicture && googlePicture(u.image) ? `/api/me/avatar?v=${pictureVersion(u.image!)}` : null);

/** Who made a shared creation: only with a nickname, only while they show it, never for a blocked account. */
export function publicMaker(u: PictureChoice & { nickname: string | null; showOnShares: boolean; blockedAt: Date | null }, shareId: string) {
  if (!u.nickname || !u.showOnShares || u.blockedAt) return null;
  return { name: u.nickname, picture: u.useGooglePicture && googlePicture(u.image) ? `/s/${shareId}/maker?v=${pictureVersion(u.image!)}` : null };
}
