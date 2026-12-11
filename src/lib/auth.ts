import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

// --- Zugriff: Benutzername + Passwort ---------------------------------------
// Ein einziger Login (die Flugdaten sind privat). Benutzer steht in AUTH_USERNAME,
// das Passwort NUR als bcrypt-Hash in AUTH_PASSWORD_HASH (kein Klartext).
// Session als JWT (keine DB nötig) -> funktioniert auch im proxy.ts.
const USER = (process.env.AUTH_USERNAME ?? "").trim().toLowerCase();
// Hash base64-kodiert in der Env (vermeidet, dass der $-haltige bcrypt-Hash
// von Env-Loadern als Variablen-Expansion zerstört wird).
const HASH = Buffer.from(
  process.env.AUTH_PASSWORD_HASH_B64 ?? "",
  "base64"
).toString("utf8");

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        username: { label: "Benutzer", type: "text" },
        password: { label: "Passwort", type: "password" },
      },
      async authorize(credentials) {
        const username = String(credentials?.username ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");
        if (!username || !password || !USER || !HASH) return null;
        if (username !== USER) return null;
        if (!(await bcrypt.compare(password, HASH))) return null;
        return { id: "user", name: process.env.AUTH_USERNAME ?? username };
      },
    }),
  ],
  pages: { signIn: "/login", error: "/login" },
  session: { strategy: "jwt" },
  trustHost: true,
});
