import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import { ORPCError } from "@orpc/server";
import { admin } from "../middleware/auth";
import { store, isNeon } from "../database/connection";
import { calendar, events, members, messages, transactions } from "../database/schema";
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
  snapshot: admin.handler(snapshot),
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
