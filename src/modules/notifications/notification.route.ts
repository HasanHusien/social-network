import express from "express";
const router = express.Router();
import {
  deleteNotification,
  getNotifications,
  getNotificationStats,
  markAllNotificationAsRead,
  markNotificationAsRead,
} from "./notification.controller.js";

router.get("/notifications", getNotifications);
router.put("/:id/read", markNotificationAsRead);
router.put("/read-all", markAllNotificationAsRead);
router.delete("/:id", deleteNotification);
router.get("/stats", getNotificationStats);
export default router;
