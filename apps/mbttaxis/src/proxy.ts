/**
 * Proxy (ex-middleware Next.js 16) : renouvelle le jeton d'accès avant qu'il expire.
 *
 * Pourquoi ici : les Server Components ne peuvent pas écrire de cookie. Le refresh
 * fait dans le rendu perdait donc le nouveau refresh token (rotation côté API),
 * ce qui déconnectait l'utilisateur. Ici on peut écrire le cookie sur la réponse.
 */
import { NextResponse, type NextRequest } from "next/server";
import { createAuthClient } from "@mbt/api-client/auth";

const IS_LOCAL =
  process.env.NODE_ENV !== "production" ||
  (process.env.API_URL ?? "").includes("localhost");

// Doit rester identique à `lib/auth-session.ts`.
const COOKIE_NAME = IS_LOCAL ? "client_session" : "__Host-client";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 jours
/** Renouvelle si le jeton d'accès expire dans moins de 60 secondes. */
const REFRESH_MARGIN_S = 60;

interface Session {
  a: string;
  r: string;
}

function decodeSession(raw: string): Session | null {
  try {
    const obj = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
    if (obj && typeof obj.a === "string" && typeof obj.r === "string") return obj as Session;
  } catch {
    // cookie invalide
  }
  return null;
}

function encodeSession(s: Session): string {
  return Buffer.from(JSON.stringify(s)).toString("base64url");
}

/** Lit `exp` du JWT sans le vérifier (la vérification reste faite par l'API). */
function jwtExp(token: string): number | null {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const raw = request.cookies.get(COOKIE_NAME)?.value;
  if (!raw) return NextResponse.next();

  const session = decodeSession(raw);
  if (!session) return NextResponse.next();

  const exp = jwtExp(session.a);
  const now = Math.floor(Date.now() / 1000);
  if (exp !== null && exp - now > REFRESH_MARGIN_S) return NextResponse.next();

  const client = createAuthClient({
    baseUrl: process.env.API_URL ?? "http://api.localhost:8000",
    apiKey: process.env.API_BFF_KEY,
  });
  const result = await client.refresh(session.r);

  // Échec : on laisse passer. requireAuth() redirigera vers la connexion si besoin.
  if (!result.ok) return NextResponse.next();

  const updated = encodeSession({
    a: result.data.access_token,
    r: result.data.refresh_token,
  });

  // Les Server Components de cette requête voient le nouveau cookie...
  request.cookies.set(COOKIE_NAME, updated);
  const response = NextResponse.next({ request });
  // ...et le navigateur reçoit le nouveau cookie pour les requêtes suivantes.
  response.cookies.set(COOKIE_NAME, updated, {
    httpOnly: true,
    secure: !IS_LOCAL,
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|css|js|txt)$).*)"],
};
