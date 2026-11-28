import { Router } from "express";
import menuRouter from "./menu.router.js";
import ordersRouter from "./orders.router.js";
import { restaurantAdminAuth } from "../../middlewares/restaurantAdminAuth.js";

const router = Router();

router.use(restaurantAdminAuth);
router.use("/menu", menuRouter);
router.use("/orders", ordersRouter);

export default router;
