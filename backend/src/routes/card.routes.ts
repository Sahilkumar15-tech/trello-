import { Router } from "express";
import * as cardController from "../controllers/card.controller.js";

const router = Router();

router.patch("/:id/move", cardController.moveCard);

export default router;
