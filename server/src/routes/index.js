import { Router } from "express";
import authRouter from "./auth.js";
import issueRouter from "./issues.js";
import membersRouter from "./members.js";
import notificationsRouter from "./notifications.js";
import sprintsRouter from "./sprints.js";
import analyticsRouter from "./analytics.js";

export function createApiRouter({
  isDatabaseReady = () => true
} = {}) {
  const router = Router();

  router.get("/health", (_request, response) => {
    const connected = isDatabaseReady();

    if (!connected) {
      return response.status(503).json({
        error: {
          code: "DATABASE_UNAVAILABLE",
          message: "Database is unavailable."
        }
      });
    }

    return response.status(200).json({
      data: {
        status: "ok",
        database: "connected"
      }
    });
  });

  router.use("/auth", authRouter);
  router.use("/issues", issueRouter);
  router.use("/members", membersRouter);
  router.use("/notifications", notificationsRouter);
  router.use("/sprints", sprintsRouter);
  router.use("/analytics", analyticsRouter);

  return router;
}

export default createApiRouter;


