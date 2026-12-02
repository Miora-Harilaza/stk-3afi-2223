import { ORPCError } from "@orpc/server";
import { and, eq } from "drizzle-orm";
import { base } from "../__core/app";
import { auth } from "../auth";
import { ready, store } from "../database/connection";
import { account, user } from "../database/schema";
const managedAdminEmail = process.env.STK_GOOGLE_ADMIN_EMAIL?.trim().toLowerCase();

export const admin = base.use(async ({ context, next }) => {
  if (!context.headers.has("cookie") && !context.headers.has("authorization"))
    throw new ORPCError("UNAUTHORIZED");
  await ready();
  const session = await auth.api.getSession({ headers: context.headers });
  if (!session) throw new ORPCError("UNAUTHORIZED");
  const [row] = await store
    .select({ role: user.role, email: user.email, emailVerified: user.emailVerified })
    .from(user)
    .where(eq(user.id, session.user.id));
  if (row?.role !== "admin") {
    if (
      !managedAdminEmail ||
      !row?.emailVerified ||
      row.email.toLowerCase() !== managedAdminEmail
    ) {
      throw new ORPCError("FORBIDDEN");
    }
    const [linked] = await store
      .select({ id: account.id })
      .from(account)
      .where(and(eq(account.userId, session.user.id), eq(account.providerId, "runable")))
      .limit(1);
    if (!linked) throw new ORPCError("FORBIDDEN");
  }
  return next();
});
