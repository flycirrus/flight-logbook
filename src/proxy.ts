import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

// --- Gate: nur eingeloggte (= freigeschaltete) Nutzer sehen die App ----------
// Offen: /login und /api/auth/*. Alles andere braucht eine gültige Session.
// Next.js 16: Diese Datei heißt proxy.ts (früher middleware.ts).
export default auth((req) => {
  const { pathname } = req.nextUrl;

  // NextAuth-Endpunkte müssen frei erreichbar sein (Login-Flow).
  if (pathname.startsWith("/api/auth")) return NextResponse.next();

  const loggedIn = !!req.auth?.user;

  // Login-Seite: eingeloggte Nutzer direkt aufs Dashboard.
  if (pathname === "/login") {
    if (loggedIn) return NextResponse.redirect(new URL("/", req.url));
    return NextResponse.next();
  }

  if (loggedIn) return NextResponse.next();

  // Nicht eingeloggt: API -> 401 JSON, Seiten -> auf /login.
  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Nicht angemeldet" }, { status: 401 });
  }
  const url = new URL("/login", req.url);
  url.searchParams.set("callbackUrl", pathname);
  return NextResponse.redirect(url);
});

export const config = {
  // Statische Assets & PWA-Dateien öffentlich lassen, sonst alles durch den Gate.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.json|sw.js|icon-192.png|icon-512.png|apple-touch-icon.png).*)",
  ],
};
