import { createRoute, z } from "@hono/zod-openapi";
import * as HttpStatusCodes from "stoker/http-status-codes";
import { jsonContent, jsonContentRequired } from "stoker/openapi/helpers";
import { createErrorSchema } from "stoker/openapi/schemas";

import {
  insertPreferenceSchema,
  insertUserSchema,
  selectPreferenceSchema,
  selectUserSchema,
} from "@/db/schema";
import { notFoundSchema } from "@/lib/constants";

export const onboardingSchema = insertUserSchema.extend(insertPreferenceSchema.shape);
export const userIdParamsSchema = z.object({
  userId: z.coerce.number().int().positive(),
});

export const onboarding = createRoute({
  path: "/v1/users",
  method: "post",
  tags: ["Users"],
  request: {
    body: jsonContentRequired(onboardingSchema, "The new user's profile and preferences"),
  },
  responses: {
    [HttpStatusCodes.CREATED]: jsonContent(
      z.object({ user: selectUserSchema, preferences: selectPreferenceSchema }),
      "The created profile",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(onboardingSchema),
      "The validation error(s)",
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      z.object({ message: z.string() }),
      "The reflection profile could not be generated",
    ),
  },
});

export const getOne = createRoute({
  path: "/v1/users/{userId}",
  method: "get",
  tags: ["Users"],
  request: {
    params: userIdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.object({ user: selectUserSchema, preferences: selectPreferenceSchema }),
      "The requested profile",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(notFoundSchema, "User not found"),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(userIdParamsSchema),
      "Invalid user id",
    ),
  },
});

export type OnboardingRoute = typeof onboarding;
export type GetUserRoute = typeof getOne;
