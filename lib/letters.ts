import "server-only";
import { cache } from "react";
import { connectDb } from "./db";
import { Letter } from "./models";
import type { LetterView } from "./options";
import { publicUrl } from "./r2";
import { SAMPLE_LETTER } from "./sample";
import { getUser } from "./session";

export const SLUG = /^[A-Za-z0-9_-]{16}$/;

const formatDate = (date: Date) =>
  date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Public: anyone holding the link may read the letter. */
export const getLetter = cache(async (slug: string): Promise<LetterView | null> => {
  if (slug === SAMPLE_LETTER.slug) return SAMPLE_LETTER;
  if (!SLUG.test(slug)) return null;
  await connectDb();
  const letter = await Letter.findOne({ slug }).lean();
  if (!letter) return null;
  return {
    slug: letter.slug,
    to: letter.to,
    from: letter.from,
    body: letter.body,
    hand: letter.hand,
    paper: letter.paper,
    envelope: letter.envelope,
    seal: letter.seal,
    photos: letter.photos.map(({ key, width, height, caption }) => ({
      src: publicUrl(key),
      width,
      height,
      caption,
    })),
    date: formatDate(letter.createdAt),
  } as LetterView;
});

export type SentLetter = Pick<LetterView, "slug" | "to" | "envelope" | "seal" | "date"> & {
  photoCount: number;
  opens: number;
};

/** The signed-in writer's own letters, newest first. */
export async function getMyLetters(): Promise<SentLetter[] | null> {
  const user = await getUser();
  if (!user) return null;
  const letters = await Letter.find({ authorId: user.id })
    .sort({ createdAt: -1 })
    .limit(200)
    .select("slug to envelope seal photos opens createdAt")
    .lean();
  return letters.map((letter) => ({
    slug: letter.slug,
    to: letter.to,
    envelope: letter.envelope as SentLetter["envelope"],
    seal: letter.seal as SentLetter["seal"],
    date: formatDate(letter.createdAt),
    photoCount: letter.photos.length,
    opens: letter.opens,
  }));
}
