import express from "express";
const router = express.Router();

import {
  forgetPassword,
  login,
  logout,
  register,
  resetPassword,
  updatePassword,
} from "./auth.controller.js";

router.post("/register", register);
router.post("/login", login);
router.patch("/logout", logout);

router.patch("/updatePassword", updatePassword);
router.post("/forgetPassword", forgetPassword);
router.patch("resetToken/:token", resetPassword);

export default router;
