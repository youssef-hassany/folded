import { randomBytes } from "node:crypto";
import sharp from "sharp";
import { connectDb } from "@/lib/db";
import { Upload } from "@/lib/models";
import { deleteObjects, publicUrl, putObject } from "@/lib/r2";
import { getUser } from "@/lib/session";

const MAX_BYTES = 12 * 1024 * 1024;
const MAX_UNSENT = 40;
const ONE_DAY = 24 * 60 * 60 * 1000;

const problem = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return problem(401, "Sign in to add photos.");
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) {
    return problem(413, "That photo is too big. Try one under 12 MB.");
  }
  const input = Buffer.from(await request.arrayBuffer());
  if (input.length > MAX_BYTES) return problem(413, "That photo is too big. Try one under 12 MB.");

  await connectDb();
  await sweepAbandoned(user.id);
  if ((await Upload.countDocuments({ ownerId: user.id })) >= MAX_UNSENT) {
    return problem(429, "That's a lot of photos for one day. Try again tomorrow.");
  }

  let photo;
  try {
    // Re-encoding drops metadata, including where the photo was taken.
    photo = await sharp(input, { limitInputPixels: 60_000_000 })
      .rotate()
      .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    return problem(415, "That file couldn't be read as a photo. Try a JPG or PNG.");
  }

  const key = `photos/${randomBytes(18).toString("base64url")}.webp`;
  const { width, height } = photo.info;
  await Upload.create({ key, width, height, ownerId: user.id });
  await putObject(key, new Uint8Array(photo.data), "image/webp");
  return Response.json({ key, width, height, src: publicUrl(key) });
}

/** Removes photos this person uploaded over a day ago and never sent. */
async function sweepAbandoned(ownerId: string) {
  const old = await Upload.find({
    ownerId,
    createdAt: { $lt: new Date(Date.now() - ONE_DAY) },
  }).lean();
  if (!old.length) return;
  await Upload.deleteMany({ _id: { $in: old.map((upload) => upload._id) } });
  await deleteObjects(old.map((upload) => upload.key));
}
