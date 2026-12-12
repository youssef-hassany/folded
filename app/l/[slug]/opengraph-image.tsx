import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getLetter } from "@/lib/letters";

export const alt = "A sealed envelope with your name on it";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const asset = (name: string) => readFile(join(process.cwd(), "assets", name));

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const letter = await getLetter((await params).slug);
  const [background, font] = await Promise.all([
    asset(`og-${letter?.envelope ?? "tomato"}.png`),
    asset("GochiHand-Regular.ttf"),
  ]);
  // The font only covers Latin letters; other names get a friendly stand-in.
  const name = letter && /^[ -ÿ]+$/.test(letter.to) ? letter.to : "you";

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%" }}>
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <img src={`data:image/png;base64,${background.toString("base64")}`} width={1200} height={630} style={{ position: "absolute" }} />
        <div
          style={{
            position: "absolute",
            left: 322,
            top: 309,
            width: 420,
            height: 142,
            display: "flex",
            alignItems: "center",
            overflow: "hidden",
            transform: "rotate(-3deg)",
            color: "#27348b",
            fontFamily: "Gochi",
            fontSize: name.length > 20 ? 42 : name.length > 11 ? 56 : 84,
            lineHeight: 1,
          }}
        >
          {`to ${name}`}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Gochi", data: font, weight: 400, style: "normal" }] },
  );
}
