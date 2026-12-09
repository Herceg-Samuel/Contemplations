import type { MiddlewareHandler } from "hono";

import db from "@/db";

function getUserIdCookie(cookieHeader: string | undefined) {
  const cookie = cookieHeader
    ?.split(";")
    .map(value => value.trim())
    .find(value => value.startsWith("contemplations.userId="));

  if (!cookie) return null;
  const userId = Number(cookie.slice(cookie.indexOf("=") + 1));
  return Number.isInteger(userId) && userId > 0 ? userId : null;
}

export async function getSessionUser(cookieHeader: string | undefined) {
  const userId = getUserIdCookie(cookieHeader);
  if (!userId) return null;

  return db.query.users.findFirst({
    where: (fields, operators) => operators.eq(fields.id, userId),
  });
}

export function redirectExistingUser(): MiddlewareHandler {
  return async (c, next) => {
    if (await getSessionUser(c.req.header("cookie"))) return c.redirect("/reflect", 302);
    await next();
  };
}

export function redirectMissingUser(): MiddlewareHandler {
  return async (c, next) => {
    const userId = getUserIdCookie(c.req.header("cookie"));
    if (userId) {
      const user = await getSessionUser(c.req.header("cookie"));
      if (!user) return c.redirect("/onboarding", 302);
    }
    await next();
  };
}
