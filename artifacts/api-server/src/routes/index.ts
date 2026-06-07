import { Router, type IRouter } from "express";
import healthRouter from "./health";
import marketRouter from "./market";
import analyzeRouter from "./analyze";
import openrouterRouter from "./openrouter/index";
import chatRouter from "./chat";

const router: IRouter = Router();

router.use(healthRouter);
router.use(marketRouter);
router.use(analyzeRouter);
router.use(openrouterRouter);
router.use(chatRouter);

export default router;
