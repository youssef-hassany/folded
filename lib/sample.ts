import type { LetterView } from "./options";

/** The letter behind "open a sample" on the home page. */
export const SAMPLE_LETTER: LetterView = {
  slug: "sample",
  to: "You",
  from: "Folded",
  body: `Hello you,

I wanted to send you something slower than a text. Something you have to open.

So here is a piece of paper. You can write whatever you like on one of these: a thank you, a sorry, a happy birthday, or just what you had for lunch. Tuck in a few photos and they come out like prints from the studio down the street.

Then fold it, seal it, and send the link to someone who would smile.

Your turn!`,
  hand: "scribble",
  paper: "lined",
  envelope: "tomato",
  seal: "heart",
  photos: [
    { src: "/sample/seaside.svg", width: 900, height: 1100, caption: "the day it finally stopped raining" },
    { src: "/sample/cat.svg", width: 1100, height: 900, caption: "she sat on my first draft" },
  ],
  date: "12 Dec 2026",
};
