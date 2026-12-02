import { PGlite } from "@electric-sql/pglite";
import { drizzle as embedded } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { drizzle as remote } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import * as schema from "./schema";
const url = process.env.NEON_DATABASE_URL;
const state = globalThis as typeof globalThis & {
  stkDb?: ReturnType<typeof embedded<typeof schema>>;
  stkReady?: Promise<void>;
  stkRemote?: ReturnType<typeof remote<typeof schema>>;
};
export const isNeon = Boolean(url);
function openLocal() {
  if (!state.stkDb) {
    const local = embedded(new PGlite(resolve(process.env.STK_LOCAL_DB || ".stk-preview")), {
      schema,
    });
    const folder =
      process.env.STK_MIGRATIONS_DIR || fileURLToPath(new URL("../../../drizzle", import.meta.url));
    state.stkDb = local;
    state.stkReady = migrate(local, { migrationsFolder: folder });
    state.stkReady.catch(console.error);
  }
  return state.stkDb;
}
export const store: ReturnType<typeof embedded<typeof schema>> = url
  ? ((state.stkRemote ??= remote(postgres(url, { ssl: "require", max: 5, prepare: false }), {
      schema,
    })) as unknown as ReturnType<typeof embedded<typeof schema>>)
  : openLocal();
export async function ready() {
  await state.stkReady;
}
