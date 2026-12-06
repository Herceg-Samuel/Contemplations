import { createRoute } from "@hono/zod-openapi";
import * as HttpStatusCodes from "stoker/http-status-codes";
import { jsonContent, jsonContentRequired } from "stoker/openapi/helpers";
import { createErrorSchema } from "stoker/openapi/schemas";

import { patchPreferenceSchema, selectPreferenceSchema } from "@/db/schema";
import { notFoundSchema } from "@/lib/constants";
import { userIdParamsSchema } from "@/routes/users/users.routes";

export const getOne = createRoute({
  path: "/v1/users/{userId}/preferences",
  method: "get",
  tags: ["Preferences"],
  request: {
    params: userIdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectPreferenceSchema, "The user's preferences"),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(notFoundSchema, "User or preferences not found"),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(userIdParamsSchema),
      "Invalid user id",
    ),
  },
});

export const update = createRoute({
  path: "/v1/users/{userId}/preferences",
  method: "patch",
  tags: ["Preferences"],
  request: {
    params: userIdParamsSchema,
    body: jsonContentRequired(patchPreferenceSchema, "The preference updates"),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(selectPreferenceSchema, "The updated preferences"),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(notFoundSchema, "User or preferences not found"),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(patchPreferenceSchema).or(createErrorSchema(userIdParamsSchema)),
      "The validation error(s)",
    ),
  },
});

export type GetPreferenceRoute = typeof getOne;
export type UpdatePreferenceRoute = typeof update;
