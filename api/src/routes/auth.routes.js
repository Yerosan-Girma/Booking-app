import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { loginLimiter, registerLimiter } from "../middlewares/rateLimit.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { loginSchema, registerSchema } from "../validators/auth.validator.js";

const authRouter = Router();

authRouter.post(
  "/login",
  loginLimiter,
  validate(loginSchema, {
    source: "body",
    message: "Enter a valid email and password.",
  }),
  authController.login,
);

authRouter.post(
  "/register",
  registerLimiter,
  validate(registerSchema, {
    source: "body",
    message: "Check your username, email, and password (at least 8 characters).",
  }),
  authController.register,
);

authRouter.get("/me", authController.currentUser);
authRouter.post("/logout", authController.logout);

export default authRouter;
