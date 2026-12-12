import Image from "next/image";
import type { ReactNode } from "react";
import type { Photo } from "@/lib/options";

/** A glossy studio print: white border, lab stamp, handwritten caption. */
export function Print({
  photo,
  stamp,
  full = false,
  children,
}: {
  photo: Omit<Photo, "caption">;
  stamp: string;
  /** Show the whole picture instead of cropping extreme shapes. */
  full?: boolean;
  children?: ReactNode;
}) {
  const ratio = Math.min(Math.max(photo.width / photo.height, 0.78), 1.4);
  return (
    <>
      <span className="print-image block" style={full ? undefined : { aspectRatio: ratio }}>
        <Image src={photo.src} alt="" width={photo.width} height={photo.height} unoptimized loading="eager" />
      </span>
      <span className="print-stamp" aria-hidden>
        {stamp}
      </span>
      {children}
    </>
  );
}
