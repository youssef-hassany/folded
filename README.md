# folded

Write a letter, tuck in some photos, and send it as a link that opens like the real thing.

- `/` home page
- `/write` write and seal a letter (Google sign-in needed to seal or add photos)
- `/letters` letters you've sent: share, see whether they were opened, delete
- `/l/[slug]` the letter itself, open to anyone with the link. `/l/sample` is a demo

## Run it

```bash
npm install
npm run dev
```

`.env` needs:

| Name | What it is |
| --- | --- |
| `MONGODB_CONNECTION_STRING` | Full connection string. Data goes in the `folded` database |
| `GOOGLE_AUTH_CLIENT_ID`, `GOOGLE_AUTH_CLIENT_SECRET` | Google OAuth web client |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_ENDPOINT` | Cloudflare R2 |
| `R2_PUBLIC_URL` | Public address of the bucket |
| `APP_URL` | Production only: the site's address, e.g. `https://example.com` |

## Going live

1. Add `https://your-domain/api/auth/google/callback` to the redirect URIs of the Google OAuth client.
2. Set `APP_URL` so sign-in and link previews use the right address.

## Where things are

- `components/letter-reader.tsx` and `app/reader.css`: the opening, writing and photo animations
- `components/art.tsx` and `lib/sketch.ts`: the drawings, and the code that makes lines wobble
- `lib/options.ts`: papers, handwriting, envelopes, seals and limits
