import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

// --- Zugriff: Google-Login + E-Mail-Whitelist -------------------------------
// Nur E-Mail-Adressen aus ALLOWED_EMAILS dürfen rein (kommagetrennt).
// Kein offenes Registrieren, keine Passwörter -> die Flugdaten sind privat.
// Session als JWT (keine DB nötig) -> funktioniert problemlos auch im proxy.ts.
const ALLOWED = (process.env.ALLOWED_EMAILS ?? "")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  callbacks: {
    // Nur freigeschaltete E-Mails dürfen sich anmelden.
    async signIn({ user }) {
      const email = user.email?.trim().toLowerCase();
      if (!email) return false;
      // Keine Whitelist gesetzt -> sicherheitshalber niemanden reinlassen.
      if (ALLOWED.length === 0) return false;
      return ALLOWED.includes(email);
    },
  },
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  trustHost: true,
});
