import { Router } from "express";
import * as boardController from "../controllers/board.controller.js";
import * as cardController from "../controllers/card.controller.js";

const router = Router();

router.get("/", boardController.getBoards);
router.post("/", boardController.createBoard);
router.get("/:id", boardController.getBoardById);
router.patch("/:id", boardController.renameBoard);
router.delete("/:id", boardController.deleteBoard);
router.post("/:id/cards", cardController.createCard);

export default router;
