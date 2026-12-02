import { z } from "zod";
import { eq, asc } from "drizzle-orm";
import { base } from "../__core/app";
import { ready, store } from "../database/connection";
import { events, members, messages } from "../database/schema";
const required = (n: number) => z.string().trim().min(1).max(n);
export const publicSite = {
  events: base.handler(async () => {
    await ready();
    return store
      .select({
        id: events.id,
        titleFr: events.titleFr,
        titleMg: events.titleMg,
        descriptionFr: events.descriptionFr,
        descriptionMg: events.descriptionMg,
        day: events.day,
        time: events.time,
        location: events.location,
      })
      .from(events)
      .where(eq(events.published, true))
      .orderBy(asc(events.day));
  }),
  members: base.handler(async () => {
    await ready();
    return store
      .select({ id: members.id, name: members.name, voice: members.voice })
      .from(members)
      .where(eq(members.published, true))
      .orderBy(asc(members.name));
  }),
  contact: base
    .input(
      z.object({
        name: required(100),
        email: z.email().max(250),
        subject: required(140),
        body: required(4000),
        fax: z.string().max(300).optional(),
      }),
    )
    .handler(async ({ input }) => {
      if (input.fax) return { ok: true };
      await ready();
      await store
        .insert(messages)
        .values({
          id: crypto.randomUUID(),
          name: input.name,
          email: input.email,
          subject: input.subject,
          body: input.body,
        });
      return { ok: true };
    }),
};
