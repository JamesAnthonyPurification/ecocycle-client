import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { MongoClient, ObjectId, type Db } from "mongodb";

const baseURL = (process.env.BETTER_AUTH_URL || "http://localhost:3000").replace(/\/$/, "");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const DB_NAME = process.env.DB_NAME || "ecocycle";

// One shared client per server instance. If its first connection attempt fails (e.g. a network blip
// while a serverless instance starts), the MongoDB driver closes it for good and every later query
// fails with "Topology is closed". So we drop a closed client and create a fresh one on next use.
const globalForMongo = globalThis as unknown as { _mongoClient?: MongoClient };
function getClient(): MongoClient {
  if (!globalForMongo._mongoClient) {
    const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 10_000 });
    client.on("topologyClosed", () => {
      if (globalForMongo._mongoClient === client) globalForMongo._mongoClient = undefined;
    });
    globalForMongo._mongoClient = client;
  }
  return globalForMongo._mongoClient;
}

// Always resolves collections on the current (healthy) client.
const db = new Proxy({} as Db, {
  get(_target, prop) {
    const real = getClient().db(DB_NAME);
    const value = Reflect.get(real, prop, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});

const PHONE_RX = /^\+?[0-9\s-]{8,16}$/;

const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  // transaction:false keeps it compatible with standalone MongoDB as well as Atlas replica sets
  database: mongodbAdapter(db, { transaction: false }),
  trustedOrigins: [baseURL],
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 10 },
      "/sign-up/email": { window: 60, max: 10 },
    },
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 64,
    autoSignIn: true,
  },
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID as string,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
      }
    : undefined,
  user: {
    additionalFields: {
      // input:false => role can NEVER be set or changed by the user through the auth API.
      role: { type: "string", required: false, defaultValue: "customer", input: false },
      phone: { type: "string", required: false },
      isActive: { type: "boolean", required: false, defaultValue: true, input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  hooks: {
    // Backend validation for public registration (frontend validates too)
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const body = (ctx.body || {}) as Record<string, unknown>;
      const name = String(body.name || "").trim();
      if (name.length < 2) throw new APIError("BAD_REQUEST", { message: "Full name must be at least 2 characters" });
      if (!PHONE_RX.test(String(body.phone || "").trim())) {
        throw new APIError("BAD_REQUEST", { message: "Please enter a valid phone number" });
      }
      if ("role" in body) throw new APIError("BAD_REQUEST", { message: "Role cannot be selected" });
    }),
  },
  databaseHooks: {
    user: {
      create: {
        // Public registration (email or Google) ALWAYS creates a customer.
        // Privileged roles are assigned only by the server (seed script / admin API).
        before: async (user) => ({ data: { ...user, role: "customer", isActive: true } }),
      },
    },
    session: {
      create: {
        // Block deactivated accounts from signing in
        before: async (session) => {
          let id: ObjectId | string = String(session.userId);
          try {
            id = new ObjectId(id);
          } catch {}
          const u = await db.collection("user").findOne({ _id: id as ObjectId });
          if (u && u.isActive === false) {
            throw new APIError("FORBIDDEN", { message: "Your account has been deactivated. Please contact support." });
          }
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: baseURL,
        expirationTime: "15m",
        definePayload: ({ user }) => ({ id: user.id, email: user.email, name: user.name, role: user.role }),
      },
    }),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
export const isGoogleEnabled = googleEnabled;
