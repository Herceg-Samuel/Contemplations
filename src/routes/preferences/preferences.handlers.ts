import { eq } from "drizzle-orm";
import * as HttpStatusCodes from "stoker/http-status-codes";
import * as HttpStatusPhrases from "stoker/http-status-phrases";

import type { AppRouteHandler } from "@/lib/types";

import db from "@/db";
import { preferences, users } from "@/db/schema";
import { generateProfileSummary } from "@/lib/agents";

import type { GetPreferenceRoute, UpdatePreferenceRoute } from "./preferences.routes";

export const getOne: AppRouteHandler<GetPreferenceRoute> = async (c) => {
  const { userId } = c.req.valid("param");
  const preference = await db.query.preferences.findFirst({
    where: (fields, operators) => operators.eq(fields.userId, userId),
  });

  if (!preference) {
    return c.json({ message: HttpStatusPhrases.NOT_FOUND }, HttpStatusCodes.NOT_FOUND);
  }

  return c.json(preference, HttpStatusCodes.OK);
};

export const update: AppRouteHandler<UpdatePreferenceRoute> = async (c) => {
  const { userId } = c.req.valid("param");
  const updates = c.req.valid("json");

  const user = await db.query.users.findFirst({
    where: (fields, operators) => operators.eq(fields.id, userId),
  });
  if (!user) {
    return c.json({ message: HttpStatusPhrases.NOT_FOUND }, HttpStatusCodes.NOT_FOUND);
  }

  const currentPreference = await db.query.preferences.findFirst({
    where: (fields, operators) => operators.eq(fields.userId, userId),
  });
  if (!currentPreference) {
    return c.json({ message: HttpStatusPhrases.NOT_FOUND }, HttpStatusCodes.NOT_FOUND);
  }

  const profileSummary = await generateProfileSummary({
    interests: updates.interests ?? currentPreference.interests,
    goals: updates.goals ?? currentPreference.goals,
    agentMode: updates.agentMode ?? currentPreference.agentMode,
  });

  const preference = await db.transaction(async (tx) => {
    const [updatedPreference] = await tx.update(preferences)
      .set(updates)
      .where(eq(preferences.userId, userId))
      .returning();
    if (!updatedPreference) {
      return undefined;
    }

    await tx.update(users)
      .set({ profileSummary })
      .where(eq(users.id, userId));

    return updatedPreference;
  });

  if (!preference) {
    return c.json({ message: HttpStatusPhrases.NOT_FOUND }, HttpStatusCodes.NOT_FOUND);
  }

  return c.json(preference, HttpStatusCodes.OK);
};
