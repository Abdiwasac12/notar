import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { routeAccessMap } from "./settings";

const matchers = Object.keys(routeAccessMap).map((route) => ({
  matcher: createRouteMatcher([route]),
}));

export default clerkMiddleware(async (auth, req) => {
  const { sessionClaims } = await auth();
  const isAuthenticated = !!sessionClaims;
  for (const { matcher } of matchers) {
    if (matcher(req)) {
      // If not authenticated and not on a public route, redirect to sign-in
      if (
        !isAuthenticated &&
        req.nextUrl.pathname !== "/sign-in" &&
        req.nextUrl.pathname !== "/"
      ) {
        return NextResponse.redirect(new URL("/sign-in", req.url));
      }
      return;
    }
  }
});

export const config = {
  matcher: [
    // Protect all routes except sign-in and static assets
    "/((?!_next|sign-in|favicon.ico|logo.png|.*\\.(?:svg|png|jpg|jpeg|gif|css|js|json|txt|xml|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/((?!_next|.*\\..*).*)",
  ],
};
