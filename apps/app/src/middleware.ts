import { NextResponse } from "next/server";
import { withAuth } from "next-auth/middleware";

// /admin is cut off here, before anything renders. A check in the admin layout is not enough: Next renders a page
// alongside its layout, so the page's data reached the 404 response. Not an admin means the panel does not exist.
const isAdminPath = (path: string) => path === "/admin" || path.startsWith("/admin/");
const isAdmin = (email: unknown) =>
  typeof email === "string" &&
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());

export default withAuth(
  (req) => {
    if (isAdminPath(req.nextUrl.pathname) && !isAdmin(req.nextauth.token?.email)) {
      return new NextResponse("Not found", { status: 404, headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" } });
    }
    return NextResponse.next();
  },
  {
    pages: { signIn: "/login" },
    // /admin answers 404 itself, instead of advertising a sign-in page.
    callbacks: { authorized: ({ req, token }) => isAdminPath(req.nextUrl.pathname) || Boolean(token) },
  },
);

// /create is open (with Effects and Characters inside it): a visitor can look around, the account comes at Create. The API stays behind sign-in.
export const config = { matcher: ["/library/:path*", "/credits/:path*", "/payments/:path*", "/admin", "/admin/:path*"] };
