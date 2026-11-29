import express from "express";
const router = express.Router();
import {
  getNotifications,
  markNotificationAsRead,
} from "./notification.controller.js";

router.get("/notifications", getNotifications);
router.put("/:id/read", markNotificationAsRead);


export default router