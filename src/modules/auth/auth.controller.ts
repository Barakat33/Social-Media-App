import { Router } from "express";
import { AuthService } from "./auth.service";
import { isvalid } from "../../middleware";
import * as authValidation from "./auth.validation";

const authService = new AuthService();
const router = Router();

// 🟢 Register
router.post(
  "/register",
  isvalid(authValidation.registerSchema),
  (req, res, next) => authService.register(req, res, next)
);

// 🟢 Login
router.post(
  "/login",
  isvalid(authValidation.loginSchema),
  (req, res, next) => authService.login(req, res, next)
);

// 🟢 Confirm Email
router.post(
  "/confirm-email",
  isvalid(authValidation.confirmEmailSchema),
  (req, res, next) => authService.confirmEmail(req, res, next)
);

export default router;
