import { Router } from "express";
import * as ordersController from "../../controllers/customer/orders.controller.js";
import * as reviewsController from "../../controllers/reviews.controller.js";

const router = Router();

router.get("/", ordersController.list);
router.post("/", ordersController.create);
router.post("/:id/reviews", reviewsController.createForOrder);

export default router;