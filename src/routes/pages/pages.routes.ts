import { createRouter } from "@/lib/create-app";
import { getSessionUser, redirectExistingUser, redirectMissingUser } from "@/middlewares/user-session";

import { completePage, homePage, onboardingPage, reflectionPage } from "./page";

const router = createRouter()
  .get("/", async c => c.html(homePage({
    hasSession: Boolean(await getSessionUser(c.req.header("cookie"))),
  })))
  .get("/onboarding", redirectExistingUser(), c => c.html(onboardingPage()))
  .get("/onboarding/complete", c => c.html(completePage()))
  .get("/reflect", redirectMissingUser(), c => c.html(reflectionPage()));

export default router;
