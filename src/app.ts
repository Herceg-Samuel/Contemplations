import configureOpenAPI from "@/lib/configure-open-api";
import createApp from "@/lib/create-app";
import chats from "@/routes/chats/chats.index";
import pages from "@/routes/pages/pages.routes";
import preferences from "@/routes/preferences/preferences.index";
import users from "@/routes/users/users.index";

const app = createApp();

configureOpenAPI(app);

const routes = [
  pages,
  users,
  preferences,
  chats,
] as const;

routes.forEach((route) => {
  app.route("/", route);
});

export type AppType = typeof routes[number];

export default app;
