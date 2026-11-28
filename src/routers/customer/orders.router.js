import { Router } from "express";
import * as ordersController from "../../controllers/customer/orders.controller.js";
import * as paymentsController from "../../controllers/customer/payments.controller.js";
import * as reviewsController from "../../controllers/reviews.controller.js";

const router = Router();

router.get("/", ordersController.list);
router.post("/", ordersController.create);
router.get("/:id", ordersController.get);
router.patch("/:id/status", ordersController.updateStatus);
router.patch("/:id/cancel", ordersController.cancel);
router.get("/:id/payment", paymentsController.get);
router.post("/:id/payment/simulate", paymentsController.simulate);
router.post("/:id/reviews", reviewsController.createForOrder);

export default router;