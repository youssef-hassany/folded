import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { connectDb } from "@/lib/db";
import { env } from "@/lib/env";
import { User } from "@/lib/models";
import { getOrigin, safePath } from "@/lib/origin";
import { startSession } from "@/lib/session";

type Claims = { iss: string; aud: string; exp: number; sub: string; email?: string; name?: string };

export async function GET(request: NextRequest) {
  const origin = getOrigin(request);
  const { searchParams } = request.nextUrl;
  const jar = await cookies();
  const saved = jar.get("folded_oauth")?.value;
  jar.delete({ name: "folded_oauth", path: "/api/auth/google" });

  const fail = () => NextResponse.redirect(`${origin}/write?signin=failed`);

  try {
    const { state, verifier, next } = JSON.parse(saved ?? "{}");
    const code = searchParams.get("code");
    if (!code || !state || state !== searchParams.get("state")) return fail();

    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        code,
        client_id: env("GOOGLE_AUTH_CLIENT_ID"),
        client_secret: env("GOOGLE_AUTH_CLIENT_SECRET"),
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
        code_verifier: verifier,
      }),
    });
    if (!res.ok) {
      console.error(`Google token exchange failed with status ${res.status}`);
      return fail();
    }

    // The token comes straight from Google over TLS, so its claims can be read
    // without checking the signature. Audience, issuer and expiry still matter.
    const { id_token } = (await res.json()) as { id_token: string };
    const claims: Claims = JSON.parse(Buffer.from(id_token.split(".")[1], "base64url").toString());
    const trusted =
      claims.aud === env("GOOGLE_AUTH_CLIENT_ID") &&
      ["https://accounts.google.com", "accounts.google.com"].includes(claims.iss) &&
      claims.exp * 1000 > Date.now();
    if (!trusted || !claims.sub) return fail();

    await connectDb();
    const user = await User.findOneAndUpdate(
      { googleId: claims.sub },
      { name: claims.name ?? "Friend", email: claims.email ?? "unknown" },
      { upsert: true, returnDocument: "after" },
    );
    await startSession(String(user._id));
    return NextResponse.redirect(`${origin}${safePath(next)}`);
  } catch (error) {
    console.error("Sign-in failed:", error instanceof Error ? error.message : error);
    return fail();
  }
}
