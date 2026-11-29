import express from "express";
const router = express.Router();
import {
  getNotifications,
  markAllNotificationAsRead,
  markNotificationAsRead,
} from "./notification.controller.js";

router.get("/notifications", getNotifications);
router.put("/:id/read", markNotificationAsRead);
router.put("/read-all", markAllNotificationAsRead);

export default router;
