import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import employeesRouter from "./employees";
import tasksRouter from "./tasks";
import leavesRouter from "./leaves";
import attendanceRouter from "./attendance";
import dashboardRouter from "./dashboard";
import analyticsRouter from "./analytics";
import notificationsRouter from "./notifications";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(employeesRouter);
router.use(tasksRouter);
router.use(leavesRouter);
router.use(attendanceRouter);
router.use(dashboardRouter);
router.use(analyticsRouter);
router.use(notificationsRouter);
router.use(aiRouter);

export default router;
