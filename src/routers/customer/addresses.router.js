import { Router } from "express";
import * as addressesController from "../../controllers/customer/addresses.controller.js";

const router = Router();

router.get("/", addressesController.list);
router.post("/", addressesController.create);
router.get("/:id", addressesController.get);
router.put("/:id", addressesController.update);
router.delete("/:id", addressesController.remove);
router.patch("/:id/default", addressesController.setDefault);

export default router;
