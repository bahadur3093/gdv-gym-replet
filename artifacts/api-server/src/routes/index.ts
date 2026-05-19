import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import sessionsRouter from "./sessions.js";
import gymRouter from "./gym.js";
import maintenanceRouter from "./maintenance.js";
import dashboardRouter from "./dashboard.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(sessionsRouter);
router.use(gymRouter);
router.use(maintenanceRouter);
router.use(dashboardRouter);

export default router;
