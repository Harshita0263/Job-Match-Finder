import { Router, type IRouter } from "express";
import healthRouter from "./health";
import jobsRouter from "./jobs";
import liveJobsRouter from "./live-jobs";

const router: IRouter = Router();

router.use(healthRouter);
router.use(liveJobsRouter);
router.use(jobsRouter);

export default router;
