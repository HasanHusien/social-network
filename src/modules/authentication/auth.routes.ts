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
  forgetPasswordValidator,
  loginValidator,
  registerValidator,
  resetPasswordValidator,
  updatePasswordValidator,
} from "../../validators/auth.validator.js";
import { protect } from "../../middlewares/protect.js";

router.post("/register", validate(registerValidator), register);
router.post("/login", validate(loginValidator), login);
router.patch("/logout", logout);

router.use(protect);

router.patch(
  "/updatePassword",
  validate(updatePasswordValidator),
  updatePassword,
);
router.post(
  "/forgetPassword",
  validate(forgetPasswordValidator),
  forgetPassword,
);
router.patch(
  "/resetPassword/:token",
  validate(resetPasswordValidator),
  resetPassword,
);

export default router;
