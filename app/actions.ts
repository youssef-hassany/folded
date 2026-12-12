"use server";

import { randomBytes } from "node:crypto";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { connectDb } from "@/lib/db";
import { SLUG } from "@/lib/letters";
import { Letter, Upload } from "@/lib/models";
import { ENVELOPES, HANDS, LIMITS, PAPERS, SEALS, isOption } from "@/lib/options";
import { deleteObjects } from "@/lib/r2";
import { endSession, getUser } from "@/lib/session";

export type SealInput = {
  to: string;
  from: string;
  body: string;
  hand: string;
  paper: string;
  envelope: string;
  seal: string;
  photos: { key: string; caption: string }[];
};

export type SealResult = { slug: string } | { error: string };

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function sealLetter(input: SealInput): Promise<SealResult> {
  const user = await getUser();
  if (!user) return { error: "You've been signed out. Sign in again and your draft will still be here." };

  const to = text(input?.to, LIMITS.name);
  const from = text(input?.from, LIMITS.name);
  const body = text(input?.body, LIMITS.body);
  if (!to) return { error: "Who is it for? Write their name at the top." };
  if (!body) return { error: "The paper is still blank. Write a little something first." };
  if (!from) return { error: "Sign your name at the bottom." };

  const { hand, paper, envelope, seal } = input;
  if (
    !isOption(HANDS, hand) ||
    !isOption(PAPERS, paper) ||
    !isOption(ENVELOPES, envelope) ||
    !isOption(SEALS, seal) ||
    !Array.isArray(input.photos) ||
    input.photos.length > LIMITS.photos
  ) {
    return { error: "Something about this letter isn't right. Reload the page and try again." };
  }

  await connectDb();
  // Only photos this person uploaded, and hasn't used yet, can go in.
  const keys = input.photos.map((photo) => String(photo?.key));
  const uploads = await Upload.find({ key: { $in: keys }, ownerId: user.id }).lean();
  const byKey = new Map(uploads.map((upload) => [upload.key, upload]));
  if (byKey.size !== keys.length) {
    return { error: "One of the photos has expired. Remove it and add it again." };
  }

  const slug = randomBytes(12).toString("base64url");
  await Letter.create({
    slug,
    authorId: user.id,
    to,
    from,
    body,
    hand,
    paper,
    envelope,
    seal,
    photos: input.photos.map((photo) => {
      const { key, width, height } = byKey.get(photo.key)!;
      return { key, width, height, caption: text(photo.caption, LIMITS.caption) };
    }),
  });
  await Upload.deleteMany({ key: { $in: keys }, ownerId: user.id });
  return { slug };
}

/** Counts an opening, unless it's the writer looking at their own letter. */
export async function markOpened(slug: string) {
  if (typeof slug !== "string" || !SLUG.test(slug)) return;
  const user = await getUser();
  await connectDb();
  const notMine = user ? { authorId: { $ne: user.id } } : {};
  await Letter.updateOne({ slug, ...notMine }, { $inc: { opens: 1 }, $min: { firstOpenedAt: new Date() } });
}

export async function deleteLetter(slug: string) {
  const user = await getUser();
  if (!user || typeof slug !== "string") return;
  const letter = await Letter.findOneAndDelete({ slug, authorId: user.id }).lean();
  if (letter) await deleteObjects(letter.photos.map((photo) => photo.key));
  refresh();
}

export async function signOut() {
  await endSession();
  redirect("/");
}
