import express from "express";
const router = express.Router();
import {
  deleteNotification,
  getNotifications,
  getNotificationStats,
  markAllNotificationAsRead,
  markNotificationAsRead,
} from "./notification.controller.js";
import { protect } from "../../middlewares/protect.js";

router.use(protect);

router.get("/", getNotifications);
router.put("/:id/read", markNotificationAsRead);
router.put("/read-all", markAllNotificationAsRead);
router.delete("/:id", deleteNotification);
router.get("/stats", getNotificationStats);
export default router;
