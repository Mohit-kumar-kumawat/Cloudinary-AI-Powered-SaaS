import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const PUBLIC_PREFIXES = ["/home", "/sign-in", "/sign-up"];
const PUBLIC_API_PREFIXES = ["/api/videos"];

function matchesPath(pathname: string, prefixes: string[]) {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export default clerkMiddleware(async (auth, req) => {
  const { isAuthenticated } = await auth();
  const { pathname } = req.nextUrl;
  const isPublicRoute =
    pathname === "/" || matchesPath(pathname, PUBLIC_PREFIXES);
  const isPublicApiRoute = matchesPath(pathname, PUBLIC_API_PREFIXES);
  const isAccessingDashboard = pathname === "/home";
  const isApiRequest = pathname.startsWith("/api");

  // If user is logged in and accessing a public route other than /home
  if (isAuthenticated && isPublicRoute && !isAccessingDashboard) {
    return NextResponse.redirect(new URL("/home", req.url));
  }

  // If user is not logged in and trying to access a protected page route
  if (!isAuthenticated && !isPublicRoute && !isApiRequest) {
    return NextResponse.redirect(new URL("/sign-in", req.url));
  }

  // Return 401 JSON for unauthenticated protected API requests
  if (!isAuthenticated && isApiRequest && !isPublicApiRoute) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
