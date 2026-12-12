"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { sealLetter } from "@/app/actions";
import {
  ENVELOPES,
  HANDS,
  LIMITS,
  PAPERS,
  SEALS,
  type Envelope,
  type Hand,
  type Paper,
  type Photo,
  type Seal,
} from "@/lib/options";
import { Camera, EnvelopeFront, SealArt } from "./art";
import { Print } from "./print";
import { ShareLink } from "./share-link";

type DraftPhoto = Photo & { key: string };
type Draft = {
  to: string;
  from: string;
  body: string;
  hand: Hand;
  paper: Paper;
  envelope: Envelope;
  seal: Seal;
  photos: DraftPhoto[];
};

const STORAGE = "folded-draft";
const SIGN_IN = "/api/auth/google?next=/write";

function loadDraft(userName: string | null): Draft {
  const blank: Draft = {
    to: "",
    from: userName?.split(" ")[0] ?? "",
    body: "",
    hand: "scribble",
    paper: "lined",
    envelope: "tomato",
    seal: "heart",
    photos: [],
  };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE) ?? "{}");
    return { ...blank, ...saved, from: saved.from || blank.from };
  } catch {
    return blank;
  }
}

const never = () => () => {};

/** The draft lives in the browser, so the form waits until we're there. */
export function Composer(props: { userName: string | null; signInFailed: boolean }) {
  const inBrowser = useSyncExternalStore(never, () => true, () => false);
  const [round, setRound] = useState(0);
  if (!inBrowser) return <p className="py-10 text-xl">Finding a clean sheet of paper…</p>;
  return <Desk key={round} {...props} onAgain={() => setRound(round + 1)} />;
}

function Desk({
  userName,
  signInFailed,
  onAgain,
}: {
  userName: string | null;
  signInFailed: boolean;
  onAgain: () => void;
}) {
  const [draft, setDraft] = useState(() => loadDraft(userName));
  const [sentSlug, setSentSlug] = useState<string | null>(null);
  const [uploading, setUploading] = useState(0);
  const [photoProblem, setPhotoProblem] = useState("");
  const [problem, setProblem] = useState(
    signInFailed ? "Google sign-in didn’t go through. Your draft is safe, so try once more." : "",
  );
  const [sealing, startSealing] = useTransition();
  const body = useRef<HTMLTextAreaElement>(null);
  const signedIn = userName !== null;
  const { to, from, hand, paper, envelope, seal, photos } = draft;

  const set = (change: Partial<Draft>) => setDraft((old) => ({ ...old, ...change }));

  useEffect(() => {
    if (sentSlug) return;
    try {
      localStorage.setItem(STORAGE, JSON.stringify(draft));
    } catch {
      // Private mode or full storage: writing still works, the draft just isn't kept.
    }
  }, [draft, sentSlug]);

  // The paper grows with the letter.
  useLayoutEffect(() => {
    const el = body.current;
    if (!el) return;
    const fit = () => {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    };
    fit();
    document.fonts.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [draft.body, hand, sentSlug]);

  async function addPhotos(files: File[]) {
    setPhotoProblem("");
    const room = LIMITS.photos - photos.length;
    if (files.length > room) setPhotoProblem(`Only ${LIMITS.photos} photos fit in the envelope.`);
    const chosen = files.slice(0, room);
    setUploading(chosen.length);
    for (const file of chosen) {
      try {
        const res = await fetch("/api/photos", { method: "POST", body: await shrink(file) });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error);
        setDraft((old) => ({ ...old, photos: [...old.photos, { ...result, caption: "" }] }));
      } catch (error) {
        const known = error instanceof Error && !(error instanceof TypeError || error instanceof SyntaxError);
        setPhotoProblem(known ? error.message : "That photo didn’t upload. Check your connection and try again.");
      }
      setUploading((left) => left - 1);
    }
  }

  function submit() {
    setProblem("");
    startSealing(async () => {
      try {
        const result = await sealLetter({
          ...draft,
          photos: photos.map(({ key, caption }) => ({ key, caption })),
        });
        if ("error" in result) return setProblem(result.error);
        localStorage.removeItem(STORAGE);
        setSentSlug(result.slug);
        window.scrollTo(0, 0);
      } catch {
        setProblem("The letter didn’t go through. Check your connection and try again.");
      }
    });
  }

  if (sentSlug) {
    return (
      <section className="grid justify-items-center gap-6 py-8 text-center">
        <EnvelopeFront to={to} envelope={envelope} className="arrive w-[min(84vw,400px)]" />
        <h1 className="mt-2 text-5xl">Signed, sealed.</h1>
        <p className="max-w-[38ch] text-xl">
          Now send the link to {to}. Whoever has it can open the letter, so only share it with them.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
          <ShareLink slug={sentSlug} to={to} />
          <Link href={`/l/${sentSlug}`} className="link py-2 text-xl">
            See what they’ll see
          </Link>
          <button className="link py-2 text-xl" onClick={onAgain}>
            Write another
          </button>
        </div>
      </section>
    );
  }

  return (
    <form
      className="composer pt-4"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <div className="min-w-0">
        <h1 className="sr-only">Write a letter</h1>
        <label className="mb-8 block">
          <span className="text-xl">This letter is for</span>
          <input
            className="name-field"
            value={to}
            onChange={(event) => set({ to: event.target.value })}
            maxLength={LIMITS.name}
            placeholder="their name"
            autoComplete="off"
            dir="auto"
          />
        </label>

        <div className={`write-sheet sheet paper-${paper} hand-${hand}`}>
          <textarea
            ref={body}
            value={draft.body}
            onChange={(event) => set({ body: event.target.value })}
            maxLength={LIMITS.body}
            placeholder="Start with hello…"
            aria-label="Your letter"
            dir="auto"
          />
          <label className="mt-9 flex items-baseline justify-end gap-3">
            <span>from</span>
            <input
              className="w-auto! max-w-full min-w-[5em] field-sizing-content"
              value={from}
              onChange={(event) => set({ from: event.target.value })}
              maxLength={LIMITS.name}
              placeholder="your name"
              dir="auto"
            />
          </label>
        </div>

        <section className="mt-12" aria-labelledby="photos">
          <h2 id="photos" className="text-[1.9rem]">
            Photos
          </h2>
          <p className="mt-1 mb-6">Optional. Add up to {LIMITS.photos}, and they’ll arrive as studio prints.</p>
          {photos.length > 0 && (
            <ul className="prints-edit mb-8">
              {photos.map((photo, i) => (
                <li key={photo.key}>
                  <div className="print">
                    <span className="tape" aria-hidden />
                    <Print photo={photo} stamp="FOLDED STUDIO">
                      <input
                        className="print-caption"
                        value={photo.caption}
                        maxLength={LIMITS.caption}
                        placeholder="write a caption"
                        aria-label={`Caption for photo ${i + 1}`}
                        dir="auto"
                        onChange={(event) =>
                          set({
                            photos: photos.map((other) =>
                              other.key === photo.key ? { ...other, caption: event.target.value } : other,
                            ),
                          })
                        }
                      />
                    </Print>
                  </div>
                  <button
                    type="button"
                    className="link mt-2 py-1"
                    aria-label={`Take out photo ${i + 1}`}
                    onClick={() => set({ photos: photos.filter((other) => other.key !== photo.key) })}
                  >
                    Take out
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!signedIn ? (
            <p>
              <a className="link" href={SIGN_IN}>
                Sign in with Google
              </a>{" "}
              to add photos. What you’ve written stays here.
            </p>
          ) : (
            photos.length < LIMITS.photos && (
              <label className="btn btn-quiet focus-within:outline-3 focus-within:outline-dashed">
                <Camera className="w-10" />
                {uploading ? `Developing ${uploading}…` : "Add photos"}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading > 0}
                  className="sr-only"
                  onChange={(event) => {
                    const files = Array.from(event.target.files ?? []);
                    event.target.value = "";
                    if (files.length) addPhotos(files);
                  }}
                />
              </label>
            )
          )}
          <p className="problem mt-3" role="alert">
            {photoProblem}
          </p>
        </section>
      </div>

      <aside className="tray grid gap-7">
        <div className="relative max-w-[340px]">
          <EnvelopeFront to={to} envelope={envelope} />
          <SealArt kind={seal} className="absolute -right-3 -bottom-3 w-[21%] rotate-6" />
        </div>
        <Choices
          legend="Handwriting"
          name="hand"
          options={HANDS}
          value={hand}
          onPick={(hand) => set({ hand })}
          render={(key, label) => <span className={`hand-${key} leading-none whitespace-nowrap`}>{label}</span>}
        />
        <Choices
          legend="Paper"
          name="paper"
          options={PAPERS}
          value={paper}
          onPick={(paper) => set({ paper })}
          render={(_, label) => label}
        />
        <Choices
          legend="Envelope"
          name="envelope"
          options={ENVELOPES}
          value={envelope}
          onPick={(envelope) => set({ envelope })}
          render={(key, label) => (
            <>
              <svg viewBox="0 0 40 30" className="w-10" aria-hidden>
                <path d="M3 4c12-2 23 1 34-1 1 8-1 16 0 24-11 1-23-1-34 0C2 20 4 12 3 4Z" fill={ENVELOPES[key].fill} stroke="var(--ink)" strokeWidth="2" />
                <path d="M4 5c6 5 10 9 16 12 6-4 11-8 17-13" fill="none" stroke="var(--ink)" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span className="sr-only">{label}</span>
            </>
          )}
        />
        <Choices
          legend="Seal"
          name="seal"
          options={SEALS}
          value={seal}
          onPick={(seal) => set({ seal })}
          render={(key, label) => (
            <>
              <SealArt kind={key} className="w-9" />
              <span className="sr-only">{label}</span>
            </>
          )}
        />
        <div>
          {signedIn ? (
            <button className="btn btn-main w-full max-w-[340px]" disabled={sealing || uploading > 0}>
              {sealing ? "Licking the envelope…" : "Seal the letter"}
            </button>
          ) : (
            <>
              <a className="btn btn-main w-full max-w-[340px]" href={SIGN_IN}>
                Sign in to seal it
              </a>
              <p className="mt-3 max-w-[34ch]">With Google. Your draft will be waiting when you come back.</p>
            </>
          )}
          <p className="problem mt-3 max-w-[34ch]" role="alert">
            {problem}
          </p>
        </div>
      </aside>
    </form>
  );
}

function Choices<K extends string>({
  legend,
  name,
  options,
  value,
  onPick,
  render,
}: {
  legend: string;
  name: string;
  options: Record<K, { label: string }>;
  value: K;
  onPick: (key: K) => void;
  render: (key: K, label: string) => React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className="display mb-1 text-2xl">{legend}</legend>
      <div className="-ml-2 flex flex-wrap gap-1">
        {(Object.keys(options) as K[]).map((key) => (
          <label key={key} className="choice">
            <input type="radio" name={name} value={key} checked={value === key} onChange={() => onPick(key)} />
            <span>{render(key, options[key].label)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Scales big photos down before sending. Falls back to the original file. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return file;
    // JPEG has no transparency, so give see-through images a white back.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
    return blob ?? file;
  } catch {
    return file;
  }
}
