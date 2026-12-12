import "server-only";
import { AwsClient } from "aws4fetch";
import { env } from "./env";

let client: AwsClient | undefined;

function r2() {
  client ??= new AwsClient({
    accessKeyId: env("R2_ACCESS_KEY_ID"),
    secretAccessKey: env("R2_SECRET_ACCESS_KEY"),
    service: "s3",
    region: "auto",
  });
  return client;
}

const objectUrl = (key: string) =>
  `${new URL(env("R2_ENDPOINT")).origin}/${env("R2_BUCKET_NAME")}/${key}`;

export async function putObject(key: string, body: Uint8Array<ArrayBuffer>, contentType: string) {
  const signed = await r2().sign(objectUrl(key), {
    method: "PUT",
    headers: {
      "content-type": contentType,
      "cache-control": "public, max-age=31536000, immutable",
    },
  });
  // Send the bytes directly rather than through the signed Request: that turns
  // them into a stream without a length, which R2 rejects with a 411.
  const res = await fetch(signed.url, { method: "PUT", headers: signed.headers, body });
  if (!res.ok) throw new Error(`R2 upload failed with status ${res.status}`);
}

export async function deleteObjects(keys: string[]) {
  const results = await Promise.allSettled(
    keys.map(async (key) => {
      const res = await r2().fetch(objectUrl(key), { method: "DELETE" });
      if (!res.ok) throw new Error(`R2 delete failed with status ${res.status}`);
    }),
  );
  for (const result of results) {
    if (result.status === "rejected") console.error(result.reason);
  }
}

export const publicUrl = (key: string) => `${env("R2_PUBLIC_URL").replace(/\/+$/, "")}/${key}`;
