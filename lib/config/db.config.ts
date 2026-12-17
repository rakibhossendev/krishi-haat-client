import "server-only"

import { MongoClient } from "mongodb"

import { env } from "./env-config"

/** Application database name — the Atlas URI may omit it. */
const DATABASE_NAME = "krishihaat"

// Reuse one client across dev hot reloads so module re-evaluation does not
// open a new connection every time.
const globalWithMongo = globalThis as typeof globalThis & {
  mongoClient?: MongoClient
}

export const client =
  globalWithMongo.mongoClient ?? new MongoClient(env.MONGODB_BASE_URL)
if (process.env.NODE_ENV !== "production") {
  globalWithMongo.mongoClient = client
}

/** Shared database handle used by BetterAuth (and later data access). */
export const db = client.db(DATABASE_NAME)
