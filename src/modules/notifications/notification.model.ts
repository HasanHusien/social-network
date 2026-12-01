import type {
  INotification,
  NotificationModel,
} from "../../types/notificationTypes.js";
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema<
  INotification,
  NotificationModel
>(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Notification must have a recipient"],
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Notification must have a sender"],
    },
    type: {
      type: String,
      enum: ["like", "comment", "reply", "follow", "follow_request", "mention"],
      required: [true, "Notification type is required"],
    },
    entityType: {
      type: String,
      enum: ["post", "comment", "user"],
      required: [true, "Entity type is required"],
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, "Entity id is required"],
      refPath: "entityType",
    },
    message: {
      type: String,
      required: [true, "Notification message is required"],
      maxlength: [500, "Message cannot exceed 500 characters"],
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
    },
    groupKey: {
      type: String,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

notificationSchema.statics.createNotification = async function (
  this: any,
  data: any,
) {
  const notification = new this(data);
  await notification.save();
};
export const Notification = mongoose.model<INotification, NotificationModel>(
  "Notification",
  notificationSchema,
);
