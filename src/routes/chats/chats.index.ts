import { createRouter } from "@/lib/create-app";

import * as handlers from "./chats.handlers";
import * as routes from "./chats.routes";

const router = createRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.create, handlers.create)
  .openapi(routes.getOne, handlers.getOne)
  .openapi(routes.update, handlers.update)
  .openapi(routes.remove, handlers.remove)
  .openapi(routes.sendMessage, handlers.sendMessage)
  .openapi(routes.recordFeedback, handlers.recordFeedback);

export default router;
