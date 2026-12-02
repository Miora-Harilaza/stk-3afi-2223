import type { RouterClient } from "@orpc/server";
import { createApp } from "./__core/app";
import { auth } from "./auth";
import { ready } from "./database/connection";
import { isNeon, store } from "./database/connection";
import { eq } from "drizzle-orm";
import { user } from "./database/schema";
import { publicSite } from "./routes/publicSite";
import { management } from "./routes/management";
import { ping } from "./routes/ping";

// API features are oRPC procedures, one file per feature in ./routes/,
// composed into this router — typed end-to-end via the clients
// (web: src/web/lib/api.ts, mobile: lib/api.ts).
// Keep each routes/ file under 500 lines (`bun run lint` enforces this);
// split into more feature files as they grow.
// Patterns and examples: skills/app/references/api.md
export const router = {
  ping,
  publicSite,
  management,
};

export type AppRouter = typeof router;
/** Typed client for the router — used by the web and mobile api clients. */
export type AppRouterClient = RouterClient<AppRouter>;

const app = createApp(router);
app.on(["GET", "POST"], "/api/auth/*", async (c) => {
  await ready();
  if (c.req.path === "/api/auth/sign-up/email") {
    if (
      process.env.NODE_ENV !== "development" ||
      process.env.STK_PROVISION_ADMIN !== "1" ||
      isNeon
    )
      return c.notFound();
    const [existingAdmin] = await store
      .select({ id: user.id })
      .from(user)
      .where(eq(user.role, "admin"))
      .limit(1);
    if (existingAdmin) return c.notFound();
  }
  return auth.handler(c.req.raw);
});
// Rare plain-HTTP endpoints (webhooks, streaming, the Better Auth handler)
// register here with full paths, e.g. app.post("/api/webhooks/example", ...)

export default app;
