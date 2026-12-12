import type { CSSProperties, SVGProps } from "react";
import { ENVELOPES, type Envelope, type Seal } from "@/lib/options";
import { box, hatch, outline, shape } from "@/lib/sketch";

const INK = "var(--ink)";

const pen = {
  fill: "none",
  stroke: INK,
  strokeWidth: 2.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Filters shared by every drawing. Rendered once, in the root layout. */
export function DrawingTools() {
  return (
    <svg width="0" height="0" aria-hidden style={{ position: "absolute" }}>
      <defs>
        {/* Wax crayon: the colour skips over the grain of the paper. */}
        <filter id="crayon" x="-4%" y="-4%" width="108%" height="108%">
          <feTurbulence type="fractalNoise" baseFrequency="0.55 0.22" numOctaves="3" seed="4" result="grain" />
          <feColorMatrix in="grain" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 4.5" result="gaps" />
          <feComposite in="SourceGraphic" in2="gaps" operator="in" result="wax" />
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="9" result="wave" />
          <feDisplacementMap in="wax" in2="wave" scale="5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* Three versions of the same line; cycling them makes a drawing "breathe". */}
        {[3, 11, 27].map((seed, i) => (
          <filter key={seed} id={`wobble-${i}`} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed={seed} result="noise" />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        ))}
      </defs>
    </svg>
  );
}

/** A coloured shape with pencil outline: tint underneath, crayon on top. */
function Coloured({
  points,
  fill,
  tint,
  seed = 1,
  amp = 2.5,
}: {
  points: (readonly [number, number])[];
  fill: string;
  tint?: string;
  seed?: number;
  amp?: number;
}) {
  return (
    <>
      {tint && <path d={shape(points, seed, amp)} fill={tint} />}
      <path d={shape(points, seed + 1, amp)} fill={fill} filter="url(#crayon)" />
      <path d={outline(points, seed + 2, amp)} {...pen} />
    </>
  );
}

export function SealArt({ kind, ...props }: { kind: Seal } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 80 80" aria-hidden {...props}>
      {kind === "heart" && (
        <>
          <path d="M40 70C18 54 6 40 9 25c3-15 22-17 31-2 8-15 28-14 31 1 3 16-9 30-31 46Z" fill="#f9a9b4" />
          <path d="M40 69C18 53 8 40 11 26c3-14 20-15 29 0 9-15 27-13 29 1 3 14-8 27-29 42Z" fill="#e5384f" filter="url(#crayon)" />
          <path d="M41 70C17 54 5 40 9 25c4-15 23-16 31-1 8-16 28-15 31 0 3 17-8 30-32 47" {...pen} />
          <path d="M19 28c1-5 4-7 8-7" {...pen} stroke="#fff" />
        </>
      )}
      {kind === "star" && (
        <>
          <path d="M40 6l10 23 24 3-18 17 5 25-21-13-21 13 5-25L6 32l24-3Z" fill="#fdeaa9" />
          <path d="M40 8l10 22 22 3-17 16 5 23-20-12-20 12 5-23L9 33l22-3Z" fill="#f3b61f" filter="url(#crayon)" />
          <path d="M39 5c4 8 7 16 11 24 8 1 16 1 25 3-7 6-12 11-19 17 2 8 3 16 6 25-8-4-15-9-22-13-7 5-14 9-21 13 2-9 3-17 5-25C18 43 12 38 5 32c9-2 17-2 25-3 3-8 6-16 10-25" {...pen} />
        </>
      )}
      {kind === "flower" && (
        <>
          {[0, 72, 144, 216, 288].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 40 40)`}>
              <path d="M40 34c-13-9-11-28 1-29 12 1 12 20-1 29Z" fill="#cdb6f0" />
              <path d="M40 34c-12-9-10-26 1-27 11 1 11 18-1 27Z" fill="#8d6bd0" filter="url(#crayon)" />
              <path d="M39 33C27 24 29 6 41 5c12 1 12 20-2 30" {...pen} />
            </g>
          ))}
          <circle cx="40" cy="40" r="10" fill="#f7cf5c" />
          <path d="M40 30c7 0 10 4 10 10s-5 10-11 10-9-5-9-10 4-11 12-10" {...pen} />
        </>
      )}
      {kind === "smile" && (
        <>
          <circle cx="40" cy="40" r="32" fill="#c9efd8" />
          <circle cx="40" cy="40" r="31" fill="#4db37e" filter="url(#crayon)" />
          <path d="M43 8c19 1 30 15 29 33-1 19-15 32-33 31C20 71 7 58 8 39 9 20 23 7 45 9" {...pen} />
          <path d="M29 29c1 3 1 6 0 9M51 28c1 4 1 7 0 10M24 47c7 13 25 14 32-1" {...pen} strokeWidth="3.4" />
        </>
      )}
    </svg>
  );
}

const PERFORATION = box(4, 4, 70, 84);

/** Postage stamp with a bird that looks pleased with itself. */
export function Stamp(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 78 92" aria-hidden {...props}>
      <path d={shape(PERFORATION, 4, 1)} fill="#fffdf5" />
      <path d={outline(PERFORATION, 8, 1)} {...pen} strokeWidth="3" strokeDasharray="1 5.4" />
      <path d={shape(box(11, 11, 56, 62), 5, 1.5)} fill="#bfe1f5" filter="url(#crayon)" />
      <path d={outline(box(11, 11, 56, 62), 6, 1.5, { passes: 1 })} {...pen} strokeWidth="1.6" />
      <path d="M22 49c2-15 14-21 24-15 4-5 12-3 12 4l5 3-6 2c0 14-12 20-23 16-6-2-10-5-12-10Z" fill="#f7cf5c" />
      <path d="M21 49c3-15 15-21 25-15 4-5 12-3 12 4l6 3-7 2c0 14-12 20-23 16-6-2-11-6-14-11M30 45c4 8 12 8 16 1M52 36v1M36 60l-1 8M43 60v8" {...pen} strokeWidth="2" />
      <text x="39" y="84" textAnchor="middle" fontSize="11" fill={INK} style={{ fontFamily: "var(--font-ui)" }}>
        1 smile
      </text>
    </svg>
  );
}

function Postmark({ date, ...props }: { date: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 170 80" aria-hidden {...props}>
      <g {...pen} strokeWidth="2" opacity=".7">
        <path d="M41 7c20-1 34 14 33 33S58 74 39 73 6 58 7 39 22 6 43 8" />
        <path d="M41 17c14 0 24 10 23 23S53 64 40 63 17 53 17 40s10-23 25-22" />
        {[18, 31, 44, 57].map((y) => (
          <path key={y} d={`M78 ${y}c8-7 14-6 21 0s14 6 22 0 14-6 21 0 13 5 20 0`} />
        ))}
      </g>
      <text x="40" y="38" textAnchor="middle" fontSize="11" fill={INK} opacity=".8" style={{ fontFamily: "var(--font-ui)" }}>
        {date.split(" ").slice(0, 2).join(" ")}
      </text>
      <text x="40" y="51" textAnchor="middle" fontSize="11" fill={INK} opacity=".8" style={{ fontFamily: "var(--font-ui)" }}>
        {date.split(" ")[2]}
      </text>
    </svg>
  );
}

const BODY = box(6, 6, 448, 288);

/** Front of the envelope, with the address. Scales to the width it is given. */
export function EnvelopeFront({
  to,
  envelope,
  date,
  className = "",
  style,
}: {
  to: string;
  envelope: Envelope;
  date?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const { fill, lining } = ENVELOPES[envelope];
  return (
    <div className={`envelope ${className}`} style={style}>
      <svg viewBox="0 0 460 300" aria-hidden className="envelope-art">
        <path d={shape(BODY, 2, 3)} fill={lining} />
        <path d={shape(BODY, 3, 3)} fill={fill} filter="url(#crayon)" />
        <path d={outline(BODY, 7, 3)} {...pen} strokeWidth="3" />
        <path d={shape(box(62, 136, 250, 84), 12, 3)} fill="#fffef9" />
        <path d={outline(box(62, 136, 250, 84), 14, 2.5, { passes: 1 })} {...pen} strokeWidth="1.8" />
      </svg>
      <Stamp className="envelope-stamp" />
      {date && <Postmark date={date} className="envelope-postmark" />}
      <p className="envelope-to" data-long={to.length > 13 || undefined}>
        <span>to</span> <bdi>{to || "…"}</bdi>
      </p>
    </div>
  );
}

const POCKET = [
  [6, 8],
  [230, 178],
  [454, 8],
  [454, 294],
  [6, 294],
] as const;

export function EnvelopeInside({ envelope }: { envelope: Envelope }) {
  const { lining, dark } = ENVELOPES[envelope];
  return (
    <svg viewBox="0 0 460 300" aria-hidden className="envelope-art">
      <path d={shape(BODY, 2, 2)} fill={lining} />
      <path d={hatch(10, 10, 438, 170, 13, 3)} {...pen} stroke={dark} strokeWidth="1.6" opacity=".45" />
      <path d={outline(BODY, 5, 2)} {...pen} strokeWidth="3" />
    </svg>
  );
}

export function EnvelopePocket({ envelope }: { envelope: Envelope }) {
  const { fill, lining } = ENVELOPES[envelope];
  return (
    <svg viewBox="0 0 460 300" aria-hidden className="envelope-art">
      <path d={shape([...POCKET], 2, 2)} fill={lining} />
      <path d={shape([...POCKET], 3, 2)} fill={fill} filter="url(#crayon)" />
      <path d={outline([...POCKET], 7, 2)} {...pen} strokeWidth="3" />
      <path d={outline([[8, 292], [198, 154]], 9, 3, { closed: false })} {...pen} />
      <path d={outline([[452, 292], [262, 154]], 10, 3, { closed: false })} {...pen} />
    </svg>
  );
}

/** `open` shows the lining, pointing up from the top edge. */
export function EnvelopeFlap({ envelope, open = false }: { envelope: Envelope; open?: boolean }) {
  const { fill, lining, dark } = ENVELOPES[envelope];
  const points = open
    ? ([[6, 194], [230, 8], [454, 194]] as const)
    : ([[6, 6], [454, 6], [230, 192]] as const);
  return (
    <svg viewBox="0 0 460 200" aria-hidden className="envelope-flap-art">
      <path d={shape([...points], 2, 2)} fill={lining} />
      {open ? (
        <>
          {/* Same geometry wherever it's drawn, so a fixed id is fine. */}
          <clipPath id="flap-lining">
            <path d="M14 190L230 14l216 176Z" />
          </clipPath>
          <g clipPath="url(#flap-lining)">
            <path d={hatch(10, 10, 440, 180, 13, 3)} {...pen} stroke={dark} strokeWidth="1.6" opacity=".45" />
          </g>
        </>
      ) : (
        <path d={shape([...points], 3, 2)} fill={fill} filter="url(#crayon)" />
      )}
      <path d={outline([...points], 7, 2)} {...pen} strokeWidth="3" />
    </svg>
  );
}

export function Pen(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 90 90" aria-hidden {...props}>
      <path d="M4 86l8-24L66 8c4-5 18 8 14 14L27 77Z" fill="#fff3c9" />
      <path d="M14 61L64 11l15 14-52 51Z" fill="#f3b61f" filter="url(#crayon)" />
      <path d="M57 17l8-9c5-4 18 8 14 15l-9 8Z" fill="#f59aa6" />
      <path d="M4 86c3-8 5-16 8-24C30 44 48 27 65 8c6-4 19 9 15 15C63 41 45 59 27 77 20 80 12 83 4 86l7-4M12 62c6 4 11 9 15 15M57 17c6 4 9 9 14 14M19 69c15-15 31-30 45-45" {...pen} />
      <path d="M4 86l3-8 5 4Z" fill={INK} />
    </svg>
  );
}

export function Plane(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 120 90" aria-hidden {...props}>
      <path d="M6 42L114 6 78 82 52 54Z" fill="#fffef9" />
      <path d="M52 54L114 6 58 78Z" fill="#cde6f3" filter="url(#crayon)" />
      <path d="M5 42C41 29 78 18 115 5c-13 26-24 51-37 77C69 73 61 63 52 54 37 50 21 47 6 41M52 54C72 38 92 22 114 6M52 55c2 8 4 15 6 23 4-4 7-7 10-9" {...pen} />
    </svg>
  );
}

export function Arrow(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 80 60" aria-hidden {...props}>
      <path d="M5 9c27-6 52 8 61 42M66 52c-6-4-11-8-18-10M67 52c2-7 4-13 8-19" {...pen} strokeWidth="3" />
    </svg>
  );
}

export function Camera(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 100 80" aria-hidden {...props}>
      <path d="M8 22l22-1 7-13 27 1 6 12 22 2-1 49-82-1Z" fill="#cde6f3" />
      <path d="M8 22l22-1 7-13 27 1 6 12 22 2-1 49-82-1Z" fill="#7db7e8" filter="url(#crayon)" />
      <circle cx="50" cy="46" r="18" fill="#fffef9" />
      <path d="M7 22c8-1 15 0 23-1 3-4 5-9 8-13 8 1 17 0 25 1 3 4 4 8 7 12 8 1 15 0 23 2 0 16 1 33-1 49-28 0-56 1-83-1-1-17-3-33-1-50M51 27c12 1 19 9 18 20S60 65 49 64 31 56 32 45s9-18 21-17M50 36c6 0 9 4 9 9M77 33l6 1" {...pen} />
    </svg>
  );
}

/** The folded-paper mark in the logo. */
export function Mark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 60 52" aria-hidden {...props}>
      <path d={shape(box(5, 9, 50, 36), 2, 1.5)} fill="#ffd9cf" />
      <path d={shape(box(5, 9, 50, 36), 3, 1.5)} fill="#f26b52" filter="url(#crayon)" />
      <path d={outline(box(5, 9, 50, 36), 5, 1.5)} {...pen} strokeWidth="2.6" />
      <path d="M5 10c9 8 17 15 25 21 8-6 17-14 25-22" {...pen} strokeWidth="2.6" />
    </svg>
  );
}

/** Scribbled lines standing in for writing. */
function Scribbles({ x, y, widths, gap = 16 }: { x: number; y: number; widths: number[]; gap?: number }) {
  return (
    <g {...pen} strokeWidth="2">
      {widths.map((width, row) => {
        const bumps = Math.round(width / 12);
        let d = `M${x} ${y + row * gap}`;
        for (let i = 0; i < bumps; i++) d += `q3 ${i % 3 ? -7 : -10} 6 0t6 ${i % 2 ? 1 : -1}`;
        return <path key={row} d={d} />;
      })}
    </g>
  );
}

/** Home page hero: an opened letter, with prints sliding out. */
export function HeroScene(props: SVGProps<SVGSVGElement>) {
  const page = box(130, 36, 290, 390);
  return (
    <svg viewBox="0 0 600 520" role="img" aria-label="Drawing of an open envelope with a letter and two photos coming out" {...props}>
      <path d="M62 120C130 20 300-8 440 40s150 190 112 300-190 160-330 148S10 400 14 280c2-70 16-116 48-160Z" fill="#cde6f3" filter="url(#crayon)" />
      {/* flap */}
      <path d={shape([[84, 262], [300, 82], [516, 262]], 2, 3)} fill="#ffd9cf" />
      <path d={outline([[84, 262], [300, 82], [516, 262]], 4, 3)} {...pen} strokeWidth="3" />
      <path d={shape(box(84, 260, 432, 220), 2, 2)} fill="#ffd9cf" />
      {/* photos */}
      <g className="hero-photo-left">
        <path d={shape(box(40, 92, 130, 156), 5, 2)} fill="#fffef9" />
        <path d={shape(box(52, 104, 106, 104), 6, 2)} fill="#fbe7a1" />
        <path d="M52 178c18-30 34-28 50-6 14-20 34-22 56 4v32H52Z" fill="#62b386" filter="url(#crayon)" />
        <circle cx="124" cy="132" r="13" fill="#f26b52" filter="url(#crayon)" />
        <path d={outline(box(40, 92, 130, 156), 7, 2)} {...pen} />
        <path d={outline(box(52, 104, 106, 104), 8, 2, { passes: 1 })} {...pen} strokeWidth="1.8" />
      </g>
      {/* page */}
      <path d={shape(page, 9, 2)} fill="#fffef9" />
      <path d={outline(page, 10, 2)} {...pen} strokeWidth="2.8" />
      <Scribbles x={158} y={84} widths={[96]} />
      <Scribbles x={158} y={118} widths={[228, 206, 232, 120]} gap={26} />
      <g className="hero-photo-right">
        <path d={shape(box(404, 112, 124, 148), 15, 2)} fill="#fffef9" />
        <path d={shape(box(415, 123, 102, 98), 16, 2)} fill="#f9ccd3" />
        <path d="M444 214c-6-30 2-52 24-52s30 24 24 52Z" fill="#f3b61f" filter="url(#crayon)" />
        <path d="M444 214c-6-30 2-52 24-52s30 24 24 52M450 168l-3-15 12 10M486 168l4-15-13 9M460 184v3M476 184v3M463 194c3 4 8 4 11 0" {...pen} strokeWidth="2" />
        <path d={outline(box(404, 112, 124, 148), 17, 2)} {...pen} />
        <path d={outline(box(415, 123, 102, 98), 18, 2, { passes: 1 })} {...pen} strokeWidth="1.8" />
      </g>
      {/* envelope pocket */}
      <g transform="translate(70 252) scale(1 .78)">
        <Coloured
          points={[[12, 8], [230, 168], [448, 8], [448, 294], [12, 294]]}
          fill="#f26b52"
          tint="#ffd9cf"
          seed={20}
          amp={3}
        />
        <path d={outline([[14, 290], [196, 146]], 9, 3, { closed: false })} {...pen} />
        <path d={outline([[446, 290], [264, 146]], 10, 3, { closed: false })} {...pen} />
      </g>
      <SealArt kind="heart" x="250" y="352" width="100" height="100" />
    </svg>
  );
}

const comic = { viewBox: "0 0 260 180", "aria-hidden": true } as const;

export function ComicWrite() {
  return (
    <svg {...comic}>
      <path d={shape(box(0, 0, 260, 180), 1, 0)} fill="#fbe7a1" filter="url(#crayon)" />
      <g transform="rotate(-5 120 100)">
        <path d={shape(box(62, 26, 122, 160), 3, 2)} fill="#fffef9" />
        <path d={outline(box(62, 26, 122, 160), 4, 2)} {...pen} />
        <Scribbles x={78} y={56} widths={[48]} />
        <Scribbles x={78} y={82} widths={[96, 84, 48]} gap={21} />
      </g>
      <Pen x="124" y="42" width="86" height="86" className="comic-pen" />
    </svg>
  );
}

export function ComicPhotos() {
  return (
    <svg {...comic}>
      <path d={shape(box(0, 0, 260, 180), 1, 0)} fill="#f9ccd3" filter="url(#crayon)" />
      <Camera x="26" y="40" width="112" height="92" />
      <g className="comic-print" transform="rotate(9 190 100)">
        <path d={shape(box(148, 46, 82, 100), 3, 2)} fill="#fffef9" />
        <path d={shape(box(156, 54, 66, 64), 6, 1.5)} fill="#cde6f3" />
        <path d="M156 100c12-16 22-14 31-2 10-12 22-12 35 2v18h-66Z" fill="#62b386" filter="url(#crayon)" />
        <path d={outline(box(148, 46, 82, 100), 4, 2)} {...pen} />
        <path d={outline(box(156, 54, 66, 64), 5, 1.5, { passes: 1 })} {...pen} strokeWidth="1.8" />
      </g>
    </svg>
  );
}

export function ComicSend() {
  return (
    <svg {...comic}>
      <path d={shape(box(0, 0, 260, 180), 1, 0)} fill="#cde6f3" filter="url(#crayon)" />
      <path d="M18 154c34 4 44-22 24-30s-28 22 2 24c30 1 52-22 76-40" {...pen} strokeDasharray="7 9" />
      <Plane x="112" y="30" width="122" height="92" className="comic-plane" />
      <path d="M26 44c4-12 20-12 24-2 12-2 16 14 4 16H28c-12 0-12-13-2-14Z" fill="#fffef9" />
      <path d="M26 44c4-12 20-12 24-2 12-2 16 14 4 16H28c-12 0-13-13-1-14" {...pen} strokeWidth="2" />
    </svg>
  );
}
