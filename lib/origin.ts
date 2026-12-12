import "server-only";

/**
 * The public address of the site. Set APP_URL in production when the app runs
 * behind a proxy that doesn't forward the original host.
 */
export function getOrigin(request: Request): string {
  if (process.env.APP_URL) return new URL(process.env.APP_URL).origin;
  const url = new URL(request.url);
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? url.host;
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0] ?? url.protocol.replace(":", "");
  return `${proto}://${host}`;
}

/** Only allow redirects to pages on this site. */
export function safePath(value: string | null | undefined, fallback = "/write"): string {
  if (!value?.startsWith("/")) return fallback;
  const base = "http://folded.invalid";
  try {
    const url = new URL(value, base);
    return url.origin === base ? url.pathname + url.search : fallback;
  } catch {
    return fallback;
  }
}
