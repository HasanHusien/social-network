import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { APIFeatures, AppError, catchAsync } from "../../utils/index.js";
import { Notification } from "./notification.model.js";

// @rote GET network/notifications
const getNotifications = catchAsync(async (req, res, next) => {
  const features = new APIFeatures(
    Notification.find({
      recipient: req.user._id,
      active: true,
    }),
    req.query,
  );
  const notifications = await features.query
    .populate("sender", "name photo")
    .populate("entityId", "content")
    // .sort()
    // .limitFields();
  console.log(req.user._id);

  if (!notifications)
    return next(
      new AppError("Cannot found the notification", HTTP_STATUS.BAD_REQUEST),
    );

  const unreadNotificationCount = await Notification.countDocuments({
    recipient: req.user._id,
    isRead: false,
    active: true,
  });

  res.status(HTTP_STATUS.CREATED).json({
    status: "success",
    data: {
      notifications,
      unreadNotificationCount,
    },
  });
});

// @route PUT /network/notification/:id/read
const markNotificationAsRead = catchAsync(async (req, res, next) => {
  const notification = await Notification.findByIdAndUpdate(
    {
      _id: req.params.id,
      recipient: req.user._id,
    },
    { isRead: true, readAt: new Date() },
    { new: true },
  );

  if (!notification)
    return next(
      new AppError("Notification is not found", HTTP_STATUS.BAD_REQUEST),
    );

  res.status(HTTP_STATUS.OK).json({
    status: "success",
    message: "Notification marked as read successfully.",
    data: {
      notification,
    },
  });
});

// @route PUT /network/notifications/read-all
const markAllNotificationAsRead = catchAsync(async (req, res, next) => {
  const notifications = await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true, readAt: new Date() },
  );

  if (!notifications)
    return next(
      new AppError(
        "Notifications  not found, or You don't have any Notifications",
        HTTP_STATUS.BAD_REQUEST,
      ),
    );

  res.status(HTTP_STATUS.OK).json({
    status: "success",
    message: "All notifications marked as Read",
  });
});

// @route DELETE /network/notifications/:id
const deleteNotification = catchAsync(async (req, res, _next) => {
  await Notification.findByIdAndDelete({
    _id: req.params.id,
    recipient: req.user.id,
  });

  res.status(HTTP_STATUS.OK).json({
    status: "success",
    message: "Notification deleted successfully",
  });
});

// @route GET /network/notifications/stats
const getNotificationStats = catchAsync(async (req, res, next) => {
  const unreadCount = await Notification.countDocuments({
    recipient: req.user._id,
    isRead: false,
    active: true,
  });

  const totalCount = await Notification.countDocuments({
    recipient: req.user._id,
    active: true,
  });

  const typeStatus = await Notification.aggregate([
    { $match: { recipient: req.user._id, active: true } },
    { $group: { _id: "$type", count: { $sum: 1 } } },
  ]);

  const stats = {
    total: totalCount,
    unread: unreadCount,
    byType: typeStatus.reduce((acc, stat) => {
      acc[stat._id] = stat.count;
      return acc;
    }, {}),
  };

  res.status(HTTP_STATUS.OK).json({
    status: "success",
    data: {
      stats,
    },
  });
});
export {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationAsRead,
  deleteNotification,
  getNotificationStats,
};
