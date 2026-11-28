import { Router } from "express";
import * as reviewsController from "../../controllers/reviews.controller.js";

const router = Router();

router.get("/:id/reviews", reviewsController.listByDriver);

export default router;
