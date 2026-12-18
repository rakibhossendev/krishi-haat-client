import "server-only"

import { betterAuth } from "better-auth"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { jwt } from "better-auth/plugins"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

import { client, db } from "./config/db.config"
import { env } from "./config/env-config"

export const auth = betterAuth({
  appName: "KrishiHaat",
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  trustedOrigins: [
    env.BETTER_AUTH_URL,
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
    ...(process.env.NODE_ENV !== "production"
      ? ["http://localhost:3000", "http://127.0.0.1:3000"]
      : []),
  ],
  database: mongodbAdapter(db, { client }),
  emailAndPassword: {
    enabled: true,
    /** Assignment: at least 6 characters. */
    minPasswordLength: 6,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "user",
        // Assignment: anything other than "user" or "operator" is saved as
        // "user" — Admin can never be chosen at registration.
        transform: {
          input: (value) =>
            value === "user" || value === "operator" ? value : "user",
        },
      },
      phone: { type: "string", required: false },
      district: { type: "string", required: false },
      address: { type: "string", required: false },
      farmName: { type: "string", required: false },
      isVerified: {
        type: "boolean",
        defaultValue: false,
        // Only an Admin can verify (verify endpoint) — clients can never set it.
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, context) => {
          // Belt-and-braces role coercion for every user-create path.
          const role = user.role === "operator" ? "operator" : "user"

          // Email/password registration must carry the profile details the
          // register form collects; OAuth sign-ups skip this.
          if (context?.path === "/sign-up/email") {
            const hasPhone = String(user.phone ?? "").trim().length > 0
            const hasDistrict = String(user.district ?? "").trim().length > 0
            if (!hasPhone || !hasDistrict) {
              throw APIError.from("BAD_REQUEST", {
                code: "MISSING_PROFILE_FIELD",
                message: "Phone and district are required",
              })
            }
          }

          // Assignment: an operator account must provide a farm/group name.
          if (role === "operator" && !String(user.farmName ?? "").trim()) {
            throw APIError.from("BAD_REQUEST", {
              code: "MISSING_FARM_NAME",
              message: "Farm or group name is required for operator accounts",
            })
          }

          return { data: { ...user, role, isVerified: false } }
        },
      },
    },
  },
  socialProviders:
    env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: env.GOOGLE_CLIENT_ID,
            clientSecret: env.GOOGLE_CLIENT_SECRET,
          },
        }
      : undefined,
  plugins: [
    {
      // Assignment password rule BetterAuth does not ship: at least one
      // uppercase and one lowercase letter — enforced server-side on sign-up.
      id: "password-complexity",
      hooks: {
        before: [
          {
            matcher: (context) => context.path === "/sign-up/email",
            handler: createAuthMiddleware(async (context) => {
              const password = context.body?.password
              if (typeof password !== "string") return
              if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
                throw APIError.from("BAD_REQUEST", {
                  code: "PASSWORD_TOO_SIMPLE",
                  message:
                    "Password must include at least one uppercase and one lowercase letter",
                })
              }
            }),
          },
        ],
      },
    },
    // Official BetterAuth JWT plugin: signs EdDSA tokens with the JWKS keys
    // the backend verifies against. The payload is reduced to the single
    // claim verifyToken needs — email only, never the role (AGENTS S2
    // re-reads the role from the database on every request).
    jwt({
      jwt: {
        definePayload: (session) => ({ email: session.user.email }),
      },
    }),
  ],
})
