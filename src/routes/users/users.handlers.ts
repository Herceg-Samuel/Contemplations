import * as HttpStatusCodes from "stoker/http-status-codes";
import * as HttpStatusPhrases from "stoker/http-status-phrases";

import type { AppRouteHandler } from "@/lib/types";

import db from "@/db";
import { preferences as preferencesTable, users } from "@/db/schema";
import { generateProfileSummary } from "@/lib/agents";

import type { GetUserRoute, OnboardingRoute } from "./users.routes";

export const onboarding: AppRouteHandler<OnboardingRoute> = async (c) => {
  const { name, ...preference } = c.req.valid("json");
  const profileSummary = await generateProfileSummary(preference);
  const profile = await db.transaction(async (tx) => {
    const [user] = await tx.insert(users).values({ name, profileSummary }).returning();
    const [preferences] = await tx.insert(preferencesTable).values({
      userId: user.id,
      ...preference,
    }).returning();
    return { user, preferences };
  });

  return c.json(profile, HttpStatusCodes.CREATED);
};

export const getOne: AppRouteHandler<GetUserRoute> = async (c) => {
  const { userId } = c.req.valid("param");
  const user = await db.query.users.findFirst({
    where: (fields, operators) => operators.eq(fields.id, userId),
  });

  if (!user) {
    return c.json({ message: HttpStatusPhrases.NOT_FOUND }, HttpStatusCodes.NOT_FOUND);
  }

  const preference = await db.query.preferences.findFirst({
    where: (fields, operators) => operators.eq(fields.userId, userId),
  });

  if (!preference) {
    return c.json({ message: HttpStatusPhrases.NOT_FOUND }, HttpStatusCodes.NOT_FOUND);
  }

  return c.json({ user, preferences: preference }, HttpStatusCodes.OK);
};
