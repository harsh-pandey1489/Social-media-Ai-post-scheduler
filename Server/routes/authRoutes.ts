import { Router } from "express";
import {
  loginUser,
  registerUser,
  googleLogin,
} from "../controllers/authController.js";

const authRouter = Router();

authRouter.post("/register", registerUser);
authRouter.post("/login", loginUser);

// Google Login
authRouter.post("/google", googleLogin);

export default authRouter;