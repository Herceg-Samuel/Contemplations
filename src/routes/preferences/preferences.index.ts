import { createRouter } from "@/lib/create-app";

import * as handlers from "./preferences.handlers";
import * as routes from "./preferences.routes";

const router = createRouter()
  .openapi(routes.getOne, handlers.getOne)
  .openapi(routes.update, handlers.update);

export default router;
