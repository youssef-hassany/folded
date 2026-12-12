"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { markOpened } from "@/app/actions";
import { ENVELOPES, type LetterView, type Photo } from "@/lib/options";
import { random } from "@/lib/sketch";
import { Arrow, EnvelopeFlap, EnvelopeFront, EnvelopeInside, EnvelopePocket, Pen, SealArt } from "./art";
import { Print } from "./print";

type Stage = "sealed" | "opening" | "open";
type Vars = CSSProperties & Record<`--${string}`, string | number>;
type Word = { text: string; rtl: boolean; start: number; length: number; style: Vars };

const OPENING_MS = 5560;
const MS_PER_LETTER = 42;
const LONGEST_WRITING_MS = 11_000;
const RTL = /[֐-ࣿיִ-ﻼ]/;

/** Splits the letter into words and decides when each one gets written. */
function schedule(body: string, from: string) {
  const letters = body.replace(/\s/g, "").length + from.length;
  const pace = Math.min(MS_PER_LETTER, LONGEST_WRITING_MS / letters);
  const rand = random(letters);
  let clock = 350;

  const toWords = (line: string): Word[] =>
    line
      .split(/\s+/)
      .filter(Boolean)
      .map((text) => {
        const start = clock;
        const length = text.length * pace;
        clock += length + pace;
        return {
          text,
          rtl: RTL.test(text),
          start,
          length,
          // Nobody writes in a perfectly straight line.
          style: {
            "--d": `${Math.round(start)}ms`,
            "--t": `${Math.round(length)}ms`,
            "--r": `${((rand() - 0.5) * 2.2).toFixed(2)}deg`,
            "--y": `${((rand() - 0.5) * 2.4).toFixed(1)}px`,
          },
        };
      });

  const lines = body.split(/\r?\n/).map(toWords);
  clock += 300;
  const signature = toWords(from);
  return { lines, signature, words: [...lines.flat(), ...signature], end: clock };
}

export function LetterReader({ letter }: { letter: LetterView }) {
  const [stage, setStage] = useState<Stage>("sealed");
  const [written, setWritten] = useState(false);
  const desk = useRef<HTMLElement>(null);
  const page = useRef<HTMLElement>(null);
  const timer = useRef<number>(undefined);
  const counted = useRef(false);
  const script = useMemo(() => schedule(letter.body, letter.from), [letter.body, letter.from]);
  const { desk: deskColour } = ENVELOPES[letter.envelope];

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Colours the space around the page too: overscroll and the scrollbar gutter.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.background = deskColour;
    return () => {
      root.style.background = "";
    };
  }, [deskColour]);

  function open() {
    if (!counted.current) {
      counted.current = true;
      // Only a tally for the writer; reading must work even if it fails.
      markOpened(letter.slug).catch(() => {});
    }
    window.scrollTo(0, 0);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finish = () => {
      setStage("open");
      if (still) setWritten(true);
      requestAnimationFrame(() => page.current?.focus({ preventScroll: true }));
    };
    if (still) return finish();

    const envelope = desk.current?.querySelector<HTMLElement>(".scene-layer");
    const fold = desk.current?.querySelector<HTMLElement>(".fold");
    if (envelope && fold) {
      fold.style.setProperty("--s", String((envelope.offsetWidth * 0.91) / fold.offsetWidth));
    }
    setStage("opening");
    timer.current = window.setTimeout(finish, OPENING_MS);
  }

  function foldBackUp() {
    window.scrollTo(0, 0);
    setWritten(false);
    setStage("sealed");
  }

  return (
    <main ref={desk} className="desk" data-stage={stage} style={{ "--desk": deskColour } as Vars}>
      {stage !== "open" && <Scene letter={letter} onOpen={open} />}

      <div
        className={`letter-page ${letter.photos.length ? "has-photos" : ""}`}
        style={{ "--rows": Math.ceil(letter.photos.length / 2) } as Vars}
      >
        <article
          ref={page}
          tabIndex={-1}
          aria-label={`Letter from ${letter.from} to ${letter.to}`}
          className={`letter sheet paper-${letter.paper} hand-${letter.hand} ${written ? "written" : ""}`}
        >
          <p className="letter-date">{letter.date}</p>
          {stage === "open" && (
            <>
              {script.lines.map((words, i) => (
                <p key={i} className="letter-line" dir="auto">
                  <Words words={words} />
                </p>
              ))}
              <p className="letter-from">
                <bdi>
                  <Words words={script.signature} />
                </bdi>
              </p>
              {!written && <WritingPen page={page} script={script} onDone={() => setWritten(true)} />}
            </>
          )}
        </article>
        {stage === "open" && letter.photos.length > 0 && (
          <Photos photos={letter.photos} date={letter.date} ready={written} />
        )}
      </div>

      <footer className="after-letter wrap relative z-[2] flex flex-wrap items-center justify-center gap-x-6 gap-y-4 pt-14 pb-24">
        {written ? (
          <>
            <Link href="/write" className="btn btn-main">
              Write one back
            </Link>
            <button className="link py-2 text-xl" onClick={foldBackUp}>
              Fold it back up
            </button>
          </>
        ) : (
          <button className="btn btn-quiet" onClick={() => setWritten(true)}>
            Skip the writing
          </button>
        )}
      </footer>
    </main>
  );
}

function Scene({ letter, onOpen }: { letter: LetterView; onOpen: () => void }) {
  const { envelope, seal, paper } = letter;
  const sheet = `fold-face sheet paper-${paper}`;
  return (
    <div className="scene">
      <button className="scene-front arrive" onClick={onOpen} aria-label={`Open the letter for ${letter.to}`}>
        <Arrow className="scene-arrow boil" />
        <EnvelopeFront to={letter.to} envelope={envelope} date={letter.date} />
        <span className="scene-prompt">
          <span className="btn btn-quiet">Tap to open</span>
        </span>
      </button>

      <div className="scene-layer scene-back" aria-hidden>
        <EnvelopeInside envelope={envelope} />
        <div className="scene-flap scene-flap-open">
          <EnvelopeFlap envelope={envelope} open />
        </div>
      </div>

      <div className="fold" aria-hidden>
        <div className="fold-panel fold-middle">
          <div className={sheet} />
        </div>
        <div className="fold-panel fold-bottom">
          <div className={sheet} />
          <div className="fold-face fold-outside" />
        </div>
        <div className="fold-panel fold-top">
          <div className={sheet} />
          <div className="fold-face fold-outside" />
        </div>
      </div>

      <div className="scene-layer scene-pocket" aria-hidden>
        <EnvelopePocket envelope={envelope} />
        <div className="scene-flap scene-flap-closed">
          <EnvelopeFlap envelope={envelope} />
        </div>
        <SealArt kind={seal} className="scene-seal" />
      </div>
    </div>
  );
}

function Words({ words }: { words: Word[] }) {
  return words.map((word, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span className="word" data-rtl={word.rtl || undefined} style={word.style}>
        {word.text}
      </span>
    </span>
  ));
}

/** Follows the word being written, then reports when the last one is done. */
function WritingPen({
  page,
  script,
  onDone,
}: {
  page: RefObject<HTMLElement | null>;
  script: ReturnType<typeof schedule>;
  onDone: () => void;
}) {
  const pen = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    const sheet = page.current;
    const el = pen.current;
    if (!sheet || !el) return;
    const spots = Array.from(sheet.querySelectorAll<HTMLElement>(".word"));
    const started = performance.now();
    let index = 0;
    let frame = requestAnimationFrame(function follow(now) {
      const time = now - started;
      while (index < script.words.length - 1 && time > script.words[index + 1].start) index++;
      const word = script.words[index];
      const spot = spots[index];
      if (time >= script.end || !spot) {
        done.current();
        return;
      }
      const progress = Math.min(Math.max((time - word.start) / word.length, 0), 1);
      const across = word.rtl ? 1 - progress : progress;
      const x = spot.offsetLeft + spot.offsetWidth * across;
      const y = spot.offsetTop + spot.offsetHeight * 0.72 + Math.sin(time / 38) * 4;
      el.style.transform = `translate(${x}px, ${y}px)`;
      el.dataset.on = "";
      frame = requestAnimationFrame(follow);
    });
    return () => cancelAnimationFrame(frame);
  }, [page, script]);

  return (
    <div ref={pen} className="writing-pen" aria-hidden>
      <Pen />
    </div>
  );
}

function Photos({ photos, date, ready }: { photos: Photo[]; date: string; ready: boolean }) {
  const list = useRef<HTMLUListElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState<ReadonlySet<number>>(new Set());
  const [enlarged, setEnlarged] = useState<Photo | null>(null);
  const stamp = `FOLDED STUDIO  ${date.toUpperCase()}`;

  // Beside the letter, prints wait for the writing. Below it, for being scrolled to.
  useEffect(() => {
    if (!list.current) return;
    if (!ready && window.matchMedia("(min-width: 1200px)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((entry) => entry.isIntersecting);
        if (!seen.length) return;
        for (const { target } of seen) observer.unobserve(target);
        setShown((old) => new Set([...old, ...seen.map(({ target }) => Number((target as HTMLElement).dataset.index))]));
      },
      { threshold: 0.2 },
    );
    for (const item of list.current.children) observer.observe(item);
    return () => observer.disconnect();
  }, [ready]);

  const enlarge = useCallback((photo: Photo) => {
    setEnlarged(photo);
    viewer.current?.showModal();
  }, []);

  return (
    <>
      <ul ref={list} className="photos" aria-label="Photos">
        {photos.map((photo, i) => (
          <li
            key={photo.src}
            data-index={i}
            className={`photo ${shown.has(i) ? "in" : ""}`}
            style={
              {
                "--row": Math.floor(i / 2),
                "--nudge": `${[24, 84, 40, 100, 10, 64][i % 6]}px`,
                "--tilt": `${[4, -5, -3, 3.5, 5, -4][i % 6]}deg`,
              } as Vars
            }
          >
            <button
              className="print"
              onClick={() => enlarge(photo)}
              aria-label={photo.caption ? `Enlarge photo: ${photo.caption}` : `Enlarge photo ${i + 1}`}
              style={{ animationDelay: `${(i % 2) * 260}ms` }}
            >
              <Print photo={photo} stamp={stamp}>
                <span className="print-caption" dir="auto">
                  {photo.caption}
                </span>
              </Print>
            </button>
          </li>
        ))}
      </ul>

      {ready && shown.size === 0 && (
        <button
          className="photo-hint btn btn-main"
          onClick={() => list.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
        >
          {photos.length === 1 ? "There’s a photo too" : `There are ${photos.length} photos too`} ↓
        </button>
      )}

      {/* Clicking anywhere puts the photo back down; Escape works too. */}
      <dialog ref={viewer} className="viewer" aria-label="Photo" onClick={() => viewer.current?.close()}>
        {enlarged && (
          <div className="print">
            <Print photo={enlarged} stamp={stamp} full>
              <span className="print-caption" dir="auto">
                {enlarged.caption}
              </span>
            </Print>
            <button className="btn btn-quiet absolute! top-full left-1/2 mt-3 -translate-x-1/2">Put it back</button>
          </div>
        )}
      </dialog>
    </>
  );
}
