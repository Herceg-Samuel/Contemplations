import { createRoute, z } from "@hono/zod-openapi";
import * as HttpStatusCodes from "stoker/http-status-codes";
import { jsonContent, jsonContentRequired } from "stoker/openapi/helpers";
import { createErrorSchema } from "stoker/openapi/schemas";

import {
  insertChatSchema,
  insertReadingFeedbackSchema,
  patchChatSchema,
  selectChatSchema,
  selectReadingFeedbackSchema,
} from "@/db/schema";
import { notFoundSchema } from "@/lib/constants";
import { userIdParamsSchema } from "@/routes/users/users.routes";

const chatParamsSchema = userIdParamsSchema.extend({
  chatId: z.coerce.number().int().positive(),
});
const userMessageSchema = z.object({
  content: z.string().trim().min(1).max(5_000),
});

export const list = createRoute({
  path: "/v1/users/{userId}/chats",
  method: "get",
  tags: ["Chats"],
  request: {
    params: userIdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(z.array(selectChatSchema), "The user's conversations"),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(notFoundSchema, "User not found"),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(userIdParamsSchema),
      "Invalid user id",
    ),
  },
});

export const create = createRoute({
  path: "/v1/users/{userId}/chats",
  method: "post",
  tags: ["Chats"],
  request: {
    params: userIdParamsSchema,
    body: jsonContentRequired(insertChatSchema, "The conversation to create"),
  },
  responses: {
    [HttpStatusCodes.CREATED]: jsonContent(selectChatSchema, "The created conversation"),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(notFoundSchema, "User not found"),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertChatSchema).or(createErrorSchema(userIdParamsSchema)),
      "The validation error(s)",
    ),
  },
});

export const getOne = createRoute({
  path: "/v1/users/{userId}/chats/{chatId}",
  method: "get",
  tags: ["Chats"],
  request: {
    params: chatParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectChatSchema, "The requested conversation"),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(notFoundSchema, "Conversation not found"),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(chatParamsSchema),
      "Invalid conversation id",
    ),
  },
});

export const update = createRoute({
  path: "/v1/users/{userId}/chats/{chatId}",
  method: "patch",
  tags: ["Chats"],
  request: {
    params: chatParamsSchema,
    body: jsonContentRequired(patchChatSchema, "The conversation updates"),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectChatSchema, "The updated conversation"),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(notFoundSchema, "Conversation not found"),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(patchChatSchema).or(createErrorSchema(chatParamsSchema)),
      "The validation error(s)",
    ),
  },
});

export const remove = createRoute({
  path: "/v1/users/{userId}/chats/{chatId}",
  method: "delete",
  tags: ["Chats"],
  request: {
    params: chatParamsSchema,
  },
  responses: {
    [HttpStatusCodes.NO_CONTENT]: {
      description: "Conversation deleted",
    },
    [HttpStatusCodes.NOT_FOUND]: jsonContent(notFoundSchema, "Conversation not found"),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(chatParamsSchema),
      "Invalid conversation id",
    ),
  },
});

export const sendMessage = createRoute({
  path: "/v1/users/{userId}/chats/{chatId}/messages",
  method: "post",
  tags: ["Chats"],
  request: {
    params: chatParamsSchema,
    body: jsonContentRequired(userMessageSchema, "The user's message"),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectChatSchema, "The conversation with the guide's reply"),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(notFoundSchema, "Conversation or profile not found"),
    [HttpStatusCodes.CONFLICT]: jsonContent(
      z.object({ message: z.string() }),
      "Conversation changed while generating the reply",
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      z.object({ message: z.string() }),
      "The Socratic Guide could not generate a reply",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(userMessageSchema).or(createErrorSchema(chatParamsSchema)),
      "Invalid conversation id or message",
    ),
  },
});

export const recordFeedback = createRoute({
  path: "/v1/users/{userId}/chats/{chatId}/reading-feedback",
  method: "post",
  tags: ["Chats"],
  request: {
    params: chatParamsSchema,
    body: jsonContentRequired(insertReadingFeedbackSchema, "The user's reading feedback"),
  },
  responses: {
    [HttpStatusCodes.CREATED]: jsonContent(
      selectReadingFeedbackSchema,
      "The recorded reading feedback",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(notFoundSchema, "Conversation not found"),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertReadingFeedbackSchema).or(createErrorSchema(chatParamsSchema)),
      "The validation error(s)",
    ),
  },
});

export type ListRoute = typeof list;
export type CreateRoute = typeof create;
export type GetOneRoute = typeof getOne;
export type UpdateRoute = typeof update;
export type RemoveRoute = typeof remove;
export type SendMessageRoute = typeof sendMessage;
export type RecordFeedbackRoute = typeof recordFeedback;
