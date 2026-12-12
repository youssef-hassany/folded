import "server-only";
import mongoose from "mongoose";
import { io } from "next/cache";
import { env } from "./env";

// Kept on globalThis so hot reloads in development reuse one connection.
const store = globalThis as typeof globalThis & {
  __foldedDb?: Promise<typeof mongoose>;
};

export async function connectDb() {
  // Queries depend on the moment they run, so keep them out of prerendering.
  await io();
  store.__foldedDb ??= mongoose
    .connect(env("MONGODB_CONNECTION_STRING"), {
      dbName: "folded",
      serverSelectionTimeoutMS: 10_000,
    })
    .catch((error) => {
      // Let the next request try again instead of caching the failure.
      store.__foldedDb = undefined;
      throw error;
    });
  return store.__foldedDb;
}
