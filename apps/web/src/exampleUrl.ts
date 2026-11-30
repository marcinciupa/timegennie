// Public example pictures and clips: on Cloudflare R2 in production (README → Effect demos), in public/examples with npm run dev.
export const MEDIA_URL = process.env.NEXT_PUBLIC_MEDIA_URL ?? "";
export const exampleUrl = (path: string) => `${MEDIA_URL}${path}`;
