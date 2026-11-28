import { Router } from "express";
import * as ordersController from "../../controllers/customer/orders.controller.js";
import * as paymentsController from "../../controllers/customer/payments.controller.js";

const router = Router();

router.patch("/:id/status", ordersController.updateStatus);
router.post("/:id/payment/receive", paymentsController.receive);

export default router;
