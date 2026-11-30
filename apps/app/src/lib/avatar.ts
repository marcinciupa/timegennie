import { createHash } from "node:crypto";
import { NextResponse } from "next/server";

// Google profile pictures, served through our server: the browser never calls Google, so the pages' image policy stays
// closed and the picture's address at Google stays private. No picture is a 204, not a 4xx, which nginx would count
// towards a ban; an <img> treats it as a failed load and the letter under it stays.

const MOST_BYTES = 2_000_000;
const IMAGE_TYPE = /^image\/(jpeg|png|webp|gif)$/;

export const noPicture = () => new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });

/** Google's address for the picture at 192 px, or null for anything that is not a Google picture. */
export function googlePicture(image: string | null | undefined): string | null {
  if (!image) return null;
  try {
    const url = new URL(image);
    if (url.protocol !== "https:" || !url.hostname.endsWith(".googleusercontent.com")) return null;
    // Google hands out 96 px, soft on a phone. The same address serves any size.
    return url.href.replace(/=s\d+-c$/, "=s192-c");
  } catch {
    return null;
  }
}

/** A short fingerprint of the picture's address: links to the picture change when the picture does, so they can be cached. */
export const pictureVersion = (image: string) => createHash("sha256").update(image).digest("hex").slice(0, 12);

/** The picture itself, or a 204. */
export async function pictureResponse(image: string | null | undefined, cacheControl: string): Promise<NextResponse> {
  const picture = googlePicture(image);
  if (!picture) return noPicture();
  try {
    const res = await fetch(picture, { signal: AbortSignal.timeout(5000), redirect: "error", cache: "no-store" });
    const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!res.ok || !IMAGE_TYPE.test(type)) return noPicture();
    const body = await res.arrayBuffer();
    if (body.byteLength > MOST_BYTES) return noPicture();
    return new NextResponse(body, { headers: { "Content-Type": type, "Cache-Control": cacheControl, "X-Content-Type-Options": "nosniff" } });
  } catch {
    return noPicture();
  }
}
