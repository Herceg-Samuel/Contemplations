import { and, eq } from "drizzle-orm";
import * as HttpStatusCodes from "stoker/http-status-codes";
import * as HttpStatusPhrases from "stoker/http-status-phrases";

import type { AppRouteHandler } from "@/lib/types";

import db from "@/db";
import { chats, readingFeedback, users } from "@/db/schema";
import { generateSocraticReply } from "@/lib/agents";

import type {
  CreateRoute,
  GetOneRoute,
  ListRoute,
  RemoveRoute,
  RecordFeedbackRoute,
  SendMessageRoute,
  UpdateRoute,
} from "./chats.routes";

async function userExists(userId: number) {
  return Boolean(await db.query.users.findFirst({
    where: (fields, operators) => operators.eq(fields.id, userId),
  }));
}

export const list: AppRouteHandler<ListRoute> = async (c) => {
  const { userId } = c.req.valid("param");
  if (!await userExists(userId)) {
    return c.json({ message: HttpStatusPhrases.NOT_FOUND }, HttpStatusCodes.NOT_FOUND);
  }

  const result = await db.query.chats.findMany({
    where: (fields, operators) => operators.eq(fields.userId, userId),
  });
  return c.json(result, HttpStatusCodes.OK);
};

export const create: AppRouteHandler<CreateRoute> = async (c) => {
  const { userId } = c.req.valid("param");
  if (!await userExists(userId)) {
    return c.json({ message: HttpStatusPhrases.NOT_FOUND }, HttpStatusCodes.NOT_FOUND);
  }

  const values = c.req.valid("json");
  const [chat] = await db.insert(chats).values({ ...values, userId }).returning();
  return c.json(chat, HttpStatusCodes.CREATED);
};

export const getOne: AppRouteHandler<GetOneRoute> = async (c) => {
  const { userId, chatId } = c.req.valid("param");
  const chat = await db.query.chats.findFirst({
    where: (fields, operators) => operators.and(
      operators.eq(fields.id, chatId),
      operators.eq(fields.userId, userId),
    ),
  });

  if (!chat) {
    return c.json({ message: HttpStatusPhrases.NOT_FOUND }, HttpStatusCodes.NOT_FOUND);
  }
  return c.json(chat, HttpStatusCodes.OK);
};

export const update: AppRouteHandler<UpdateRoute> = async (c) => {
  const { userId, chatId } = c.req.valid("param");
  const updates = c.req.valid("json");
  const [chat] = await db.update(chats)
    .set(updates)
    .where(and(eq(chats.id, chatId), eq(chats.userId, userId)))
    .returning();

  if (!chat) {
    return c.json({ message: HttpStatusPhrases.NOT_FOUND }, HttpStatusCodes.NOT_FOUND);
  }
  return c.json(chat, HttpStatusCodes.OK);
};

export const remove: AppRouteHandler<RemoveRoute> = async (c) => {
  const { userId, chatId } = c.req.valid("param");
  const result = await db.delete(chats)
    .where(and(eq(chats.id, chatId), eq(chats.userId, userId)));

  if (result.rowsAffected === 0) {
    return c.json({ message: HttpStatusPhrases.NOT_FOUND }, HttpStatusCodes.NOT_FOUND);
  }
  return c.body(null, HttpStatusCodes.NO_CONTENT);
};

export const sendMessage: AppRouteHandler<SendMessageRoute> = async (c) => {
  const { userId, chatId } = c.req.valid("param");
  const { content } = c.req.valid("json");
  const [user, preference, chat] = await Promise.all([
    db.query.users.findFirst({
      where: (fields, operators) => operators.eq(fields.id, userId),
    }),
    db.query.preferences.findFirst({
      where: (fields, operators) => operators.eq(fields.userId, userId),
    }),
    db.query.chats.findFirst({
      where: (fields, operators) => operators.and(
        operators.eq(fields.id, chatId),
        operators.eq(fields.userId, userId),
      ),
    }),
  ]);

  if (!user || !preference || !chat) {
    return c.json({ message: HttpStatusPhrases.NOT_FOUND }, HttpStatusCodes.NOT_FOUND);
  }

  const reply = await generateSocraticReply({
    userId,
    chatId,
    profileSummary: user.profileSummary,
    chatSummary: chat.summary,
    interests: preference.interests,
    goals: preference.goals,
    agentMode: preference.agentMode,
    topic: chat.topic,
    history: chat.history,
    message: content,
  });

  const history = [
    ...chat.history,
    { role: "user" as const, content },
    { role: "assistant" as const, content: reply },
  ];
  const [updated] = await db.update(chats)
    .set({ history })
    .where(and(
      eq(chats.id, chatId),
      eq(chats.userId, userId),
      eq(chats.history, chat.history),
    ))
    .returning();

  if (!updated) {
    return c.json({
      message: "The conversation changed while the reply was being generated. Please retry.",
    }, HttpStatusCodes.CONFLICT);
  }
  return c.json(updated, HttpStatusCodes.OK);
};

export const recordFeedback: AppRouteHandler<RecordFeedbackRoute> = async (c) => {
  const { userId, chatId } = c.req.valid("param");
  const chat = await db.query.chats.findFirst({
    where: (fields, operators) => operators.and(
      operators.eq(fields.id, chatId),
      operators.eq(fields.userId, userId),
    ),
  });

  if (!chat) {
    return c.json({ message: HttpStatusPhrases.NOT_FOUND }, HttpStatusCodes.NOT_FOUND);
  }

  const feedback = c.req.valid("json");
  const [recorded] = await db.insert(readingFeedback)
    .values({ ...feedback, userId, chatId })
    .returning();

  return c.json(recorded, HttpStatusCodes.CREATED);
};
