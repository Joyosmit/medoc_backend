import { Router } from "express";
import { createToken, cancelToken } from "../controllers/token_controller";

const router = Router();

router.post("/", createToken);
router.post("/:tokenId/cancel", cancelToken);

export default router;
