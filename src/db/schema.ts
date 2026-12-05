import { z } from "@hono/zod-openapi";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

const timestamps = () => ({
  createdAt: integer({ mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer({ mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdate(() => new Date()),
});

export const users = sqliteTable("users", {
  id: integer({ mode: "number" }).primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  profileSummary: text().notNull().default(""),
  ...timestamps(),
});

export const preferences = sqliteTable("preferences", {
  userId: integer({ mode: "number" })
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  interests: text({ mode: "json" }).$type<string[]>().notNull(),
  goals: text({ mode: "json" }).$type<string[]>().notNull(),
  agentMode: text({ enum: ["gentle", "direct", "brutal"] }).notNull(),
  ...timestamps(),
});

export const chats = sqliteTable("chats", {
  id: integer({ mode: "number" }).primaryKey({ autoIncrement: true }),
  userId: integer({ mode: "number" })
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  topic: text().notNull(),
  history: text({ mode: "json" })
    .$type<Array<{ role: "user" | "assistant"; content: string }>>()
    .notNull(),
  summary: text(),
  ...timestamps(),
});

export const readingFeedback = sqliteTable("reading_feedback", {
  id: integer({ mode: "number" }).primaryKey({ autoIncrement: true }),
  userId: integer({ mode: "number" })
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  chatId: integer({ mode: "number" })
    .notNull()
    .references(() => chats.id, { onDelete: "cascade" }),
  readingTitle: text().notNull(),
  rating: integer({ mode: "number" }).notNull(),
  note: text(),
  ...timestamps(),
});

export const agentModes = ["gentle", "direct", "brutal"] as const;

export const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(10_000),
});

export const selectUserSchema = z.object({
  id: z.number(),
  name: z.string(),
  profileSummary: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const insertUserSchema = z.object({
  name: z.string().trim().min(1).max(200),
});

export const selectPreferenceSchema = z.object({
  userId: z.number(),
  interests: z.array(z.string().trim().min(1).max(200)),
  goals: z.array(z.string().trim().min(1).max(500)),
  agentMode: z.enum(agentModes),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const insertPreferenceSchema = z.object({
  interests: z.array(z.string().trim().min(1).max(200)).min(1).max(20),
  goals: z.array(z.string().trim().min(1).max(500)).min(1).max(20),
  agentMode: z.enum(agentModes),
});

export const patchPreferenceSchema = insertPreferenceSchema.partial().refine(
  value => Object.keys(value).length > 0,
  { message: "At least one preference field must be provided" },
);

export const selectChatSchema = z.object({
  id: z.number(),
  userId: z.number(),
  topic: z.string(),
  history: z.array(chatMessageSchema),
  summary: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const insertChatSchema = z.object({
  topic: z.string().trim().min(1).max(300),
  history: z.array(chatMessageSchema).default([]),
});

export const patchChatSchema = z.object({
  topic: z.string().trim().min(1).max(300).optional(),
  history: z.array(chatMessageSchema).optional(),
  summary: z.string().max(10_000).nullable().optional(),
}).refine(value => Object.keys(value).length > 0, {
  message: "At least one field must be provided",
});

export const selectReadingFeedbackSchema = z.object({
  id: z.number(),
  userId: z.number(),
  chatId: z.number(),
  readingTitle: z.string(),
  rating: z.number().int().min(1).max(5),
  note: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const insertReadingFeedbackSchema = z.object({
  readingTitle: z.string().trim().min(1).max(300),
  rating: z.number().int().min(1).max(5),
  note: z.string().trim().max(2_000).nullable().optional(),
});
