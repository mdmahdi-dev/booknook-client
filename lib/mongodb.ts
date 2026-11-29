import { MongoClient, type Db } from "mongodb";

const DEFAULT_DB_NAME = "booknook";

type MongoGlobal = typeof globalThis & {
  __booknookMongoClient?: MongoClient;
};

const globalForMongo = globalThis as MongoGlobal;

function createMongoClient() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      "MONGODB_URI is not defined. Add it to your .env.local file."
    );
  }

  return new MongoClient(uri, {
    serverSelectionTimeoutMS: 10_000,
  });
}

// Reuse one client across development hot reloads instead of opening a new
// connection pool on every module evaluation.
export const mongoClient =
  globalForMongo.__booknookMongoClient ?? createMongoClient();

if (process.env.NODE_ENV !== "production") {
  globalForMongo.__booknookMongoClient = mongoClient;
}

export function getDb(): Db {
  return mongoClient.db(process.env.DB_NAME || DEFAULT_DB_NAME);
}
