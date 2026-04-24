import {Router} from "express";
import {signUp, signIn, refresh, validateToken} from "../controllers/auth.controller";

const router = Router();

router.post("/sign-up", signUp);
router.post("/sign-in", signIn);
router.post("/refresh", refresh);
router.post("/validate", validateToken);

export default router;