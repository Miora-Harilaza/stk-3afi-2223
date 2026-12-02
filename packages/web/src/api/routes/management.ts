import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { ORPCError } from "@orpc/server";
import { base } from "../__core/app";
import { auth } from "../auth";
import { admin } from "../middleware/auth";
import { store, isNeon, ready } from "../database/connection";
import { calendar, events, members, messages, transactions, user } from "../database/schema";
const id = z.uuid();
const short = z.string().trim().min(1).max(180);
const note = z.string().trim().max(4000);
const day = z.iso.date();
const time = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$|^$/);
const member = z.object({
  id: id.optional(),
  name: short,
  voice: short,
  email: z.union([z.email().max(250), z.literal("")]),
  phone: z.string().max(40),
  published: z.boolean(),
});
const event = z.object({
  id: id.optional(),
  titleFr: short,
  titleMg: short,
  descriptionFr: note,
  descriptionMg: note,
  day,
  time,
  location: short,
  published: z.boolean(),
});
const slot = z.object({
  id: id.optional(),
  title: short,
  day,
  time,
  location: z.string().max(180),
  note,
});
const movement = z.object({
  id: id.optional(),
  direction: z.enum(["in", "out"]),
  label: short,
  category: short,
  amount: z.number().int().min(1).max(2_000_000_000),
  day,
});
const remove = z.object({
  id,
  kind: z.enum(["members", "events", "calendar", "transactions", "messages"]),
});
async function snapshot() {
  const [people, program, agenda, money, inbox] = await Promise.all([
    store.select().from(members).orderBy(members.name),
    store.select().from(events).orderBy(events.day),
    store.select().from(calendar).orderBy(calendar.day),
    store.select().from(transactions).orderBy(desc(transactions.day)),
    store.select().from(messages).orderBy(desc(messages.createdAt)),
  ]);
  return {
    members: people,
    events: program,
    calendar: agenda,
    transactions: money,
    messages: inbox,
    storage: isNeon ? "Neon" : "Aperçu local",
  };
}
export const management = {
  localAdminSetupAvailable: base.handler(async () => {
    if (
      process.env.NODE_ENV !== "development" ||
      process.env.STK_PROVISION_ADMIN !== "1" ||
      isNeon
    )
      return false;
    await ready();
    const [existingAdmin] = await store
      .select({ id: user.id })
      .from(user)
      .where(eq(user.role, "admin"))
      .limit(1);
    return !existingAdmin;
  }),
  claimLocalAdmin: base.handler(async ({ context }) => {
    if (
      process.env.NODE_ENV !== "development" ||
      process.env.STK_PROVISION_ADMIN !== "1" ||
      isNeon
    )
      throw new ORPCError("FORBIDDEN");
    await ready();
    const session = await auth.api.getSession({ headers: context.headers });
    if (!session) throw new ORPCError("UNAUTHORIZED");
    const [existingAdmin] = await store
      .select({ id: user.id })
      .from(user)
      .where(eq(user.role, "admin"))
      .limit(1);
    if (existingAdmin) throw new ORPCError("FORBIDDEN");
    const [updated] = await store
      .update(user)
      .set({ role: "admin" })
      .where(eq(user.id, session.user.id))
      .returning({ id: user.id });
    if (!updated) throw new ORPCError("NOT_FOUND");
    return { ok: true };
  }),
  snapshot: admin.handler(snapshot),
  listUsers: admin.handler(async () =>
    store
      .select({ id: user.id, name: user.name, email: user.email, role: user.role })
      .from(user)
      .orderBy(user.name),
  ),
  grantAdmin: admin.input(z.object({ id })).handler(async ({ input }) => {
    const [row] = await store
      .update(user)
      .set({ role: "admin" })
      .where(eq(user.id, input.id))
      .returning({ id: user.id });
    if (!row) throw new ORPCError("NOT_FOUND");
    return { ok: true };
  }),
  saveMember: admin.input(member).handler(async ({ input: { id, ...data } }) => {
    if (id) {
      const [row] = await store
        .update(members)
        .set(data)
        .where(eq(members.id, id))
        .returning({ id: members.id });
      if (!row) throw new ORPCError("NOT_FOUND");
    } else await store.insert(members).values({ id: crypto.randomUUID(), ...data });
    return { ok: true };
  }),
  saveEvent: admin.input(event).handler(async ({ input: { id, ...data } }) => {
    if (id) {
      const [row] = await store
        .update(events)
        .set(data)
        .where(eq(events.id, id))
        .returning({ id: events.id });
      if (!row) throw new ORPCError("NOT_FOUND");
    } else await store.insert(events).values({ id: crypto.randomUUID(), ...data });
    return { ok: true };
  }),
  saveSlot: admin.input(slot).handler(async ({ input: { id, ...data } }) => {
    if (id) {
      const [row] = await store
        .update(calendar)
        .set(data)
        .where(eq(calendar.id, id))
        .returning({ id: calendar.id });
      if (!row) throw new ORPCError("NOT_FOUND");
    } else await store.insert(calendar).values({ id: crypto.randomUUID(), ...data });
    return { ok: true };
  }),
  saveMovement: admin.input(movement).handler(async ({ input: { id, ...data } }) => {
    if (id) {
      const [row] = await store
        .update(transactions)
        .set(data)
        .where(eq(transactions.id, id))
        .returning({ id: transactions.id });
      if (!row) throw new ORPCError("NOT_FOUND");
    } else await store.insert(transactions).values({ id: crypto.randomUUID(), ...data });
    return { ok: true };
  }),
  readMessage: admin.input(z.object({ id })).handler(async ({ input }) => {
    await store.update(messages).set({ read: true }).where(eq(messages.id, input.id));
    return { ok: true };
  }),
  remove: admin.input(remove).handler(async ({ input }) => {
    const table = { members, events, calendar, transactions, messages }[input.kind];
    const [row] = await store
      .delete(table)
      .where(eq(table.id, input.id))
      .returning({ id: table.id });
    if (!row) throw new ORPCError("NOT_FOUND");
    return { ok: true };
  }),
  backup: admin.handler(async () => ({
    format: "stk-3afi",
    version: 1,
    exportedAt: new Date().toISOString(),
    data: await snapshot(),
  })),
};
