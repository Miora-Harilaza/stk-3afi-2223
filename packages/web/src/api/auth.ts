import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { runableManagedAuth } from "@runablehq/managed-auth/server";
import { store } from "./database/connection";
import * as schema from "./database/schema";
const website = process.env.WEBSITE_URL;
const issuer = process.env.VITE_RUNABLE_AUTH_ISSUER;
const applicationId = process.env.APPLICATION_ID;
const setup = process.env.STK_PROVISION_ADMIN === "1";
export const auth = betterAuth({
  basePath: "/api/auth",
  baseURL: website
    ? {
        allowedHosts: [
          new URL(website).host,
          ...(process.env.NODE_ENV !== "production" ? ["localhost:*", "127.0.0.1:*"] : []),
        ],
        fallback: website,
        protocol: "auto",
      }
    : "http://localhost:4200",
  trustedOrigins: [
    ...(website ? [new URL(website).origin] : []),
    ...(process.env.NODE_ENV !== "production"
      ? ["http://localhost:4200", "http://127.0.0.1:4200"]
      : []),
  ],
  database: drizzleAdapter(store, { provider: "pg", schema }),
  emailAndPassword: { enabled: true, disableSignUp: !setup, minPasswordLength: 12 },
  secret: process.env.BETTER_AUTH_SECRET,
  user: { additionalFields: { role: { type: "string", defaultValue: "user", input: false } } },
  plugins: issuer && applicationId ? runableManagedAuth({ issuer, applicationId }) : [],
});
