import { pgTable, text, boolean, timestamp, integer } from "drizzle-orm/pg-core";
const id = () => text("id").primaryKey();
const created = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
export const members = pgTable("members", {
  id: id(),
  name: text("name").notNull(),
  voice: text("voice").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  published: boolean("published").notNull().default(false),
});
export const events = pgTable("events", {
  id: id(),
  titleFr: text("title_fr").notNull(),
  titleMg: text("title_mg").notNull(),
  descriptionFr: text("description_fr").notNull(),
  descriptionMg: text("description_mg").notNull(),
  day: text("day").notNull(),
  time: text("time").notNull(),
  location: text("location").notNull(),
  published: boolean("published").notNull().default(false),
});
export const calendar = pgTable("calendar", {
  id: id(),
  title: text("title").notNull(),
  day: text("day").notNull(),
  time: text("time").notNull(),
  location: text("location").notNull(),
  note: text("note").notNull(),
});
export const transactions = pgTable("transactions", {
  id: id(),
  direction: text("direction").$type<"in" | "out">().notNull(),
  label: text("label").notNull(),
  category: text("category").notNull(),
  amount: integer("amount").notNull(),
  day: text("day").notNull(),
});
export const messages = pgTable("messages", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  createdAt: created(),
  read: boolean("read").notNull().default(false),
});
export const user = pgTable("user", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("user"),
  createdAt: created(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
export const session = pgTable("session", {
  id: id(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: created(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});
export const account = pgTable("account", {
  id: id(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: created(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
});
export const verification = pgTable("verification", {
  id: id(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: created(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
