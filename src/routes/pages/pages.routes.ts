import { createRouter } from "@/lib/create-app";

import { completePage, homePage, onboardingPage, reflectionPage } from "./page";

const router = createRouter()
  .get("/", c => c.html(homePage()))
  .get("/onboarding", c => c.html(onboardingPage()))
  .get("/onboarding/complete", c => c.html(completePage()))
  .get("/reflect", c => c.html(reflectionPage()));

export default router;
