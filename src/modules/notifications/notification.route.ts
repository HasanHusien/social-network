import express from "express";
const router = express.Router();
import {
  deleteNotification,
  getNotifications,
  markAllNotificationAsRead,
  markNotificationAsRead,
} from "./notification.controller.js";

router.get("/notifications", getNotifications);
router.put("/:id/read", markNotificationAsRead);
router.put("/read-all", markAllNotificationAsRead);
router.route("/:id").delete(deleteNotification);
export default router;
