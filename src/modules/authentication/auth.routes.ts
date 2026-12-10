import express from "express";
const router = express.Router();

import { validate } from "../../middlewares/validate.js";
import {
  forgetPassword,
  login,
  logout,
  register,
  resetPassword,
  updatePassword,
} from "./auth.controller.js";
import {
  loginValidator,
  registerValidator,
  updatePasswordValidator,
} from "../../validators/auth.validator.js";
import { protect } from "../../middlewares/protect.js";

router.post("/register", validate(registerValidator), register);
router.post("/login", validate(loginValidator), login);
router.patch("/logout", logout);

router.use(protect)

router.patch(
  "/updatePassword",
  validate(updatePasswordValidator),
  updatePassword,
);
router.post("/forgetPassword", forgetPassword);
router.patch("resetToken/:token", resetPassword);

export default router;
