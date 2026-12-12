import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { connectDb } from "./db";
import { Session, User } from "./models";

const COOKIE = "folded_session";
const THIRTY_DAYS = 30 * 24 * 60 * 60;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export type CurrentUser = { id: string; name: string };

export const getUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  await connectDb();
  const session = await Session.findOne({
    tokenHash: hash(token),
    expiresAt: { $gt: new Date() },
  }).lean();
  if (!session) return null;
  const user = await User.findById(session.userId).lean();
  return user ? { id: String(user._id), name: user.name } : null;
});

export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  await connectDb();
  await Session.create({
    tokenHash: hash(token),
    userId,
    expiresAt: new Date(Date.now() + THIRTY_DAYS * 1000),
  });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: THIRTY_DAYS,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    await connectDb();
    await Session.deleteOne({ tokenHash: hash(token) });
  }
  jar.delete(COOKIE);
}
