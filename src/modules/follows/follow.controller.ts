import { HTTP_STATUS } from "../../constants/httpStatus.js";
import {
  APIFeatures,
  AppError,
  catchAsync,
  parseObjectId,
} from "../../utils/index.js";
import { User } from "../users/user.model.js";
import { Follow } from "./follow.model.js";
import { getFollowList } from "../../factories/resource.js";
import { Notification } from "../notifications/notification.model.js";

const getFollowers = getFollowList("followers");
const getFollowing = getFollowList("following");

const followUser = catchAsync(async (req, res, next) => {
  const sourceUserId = req.user._id;
  const targetUserId = parseObjectId(req.params.userId);

  if (!targetUserId) {
    return next(new AppError("Invalid userId", HTTP_STATUS.BAD_REQUEST));
  }

  if (sourceUserId.equals(targetUserId)) {
    return next(
      new AppError("Users Cannot follow themselves", HTTP_STATUS.BAD_REQUEST),
    );
  }

  const targetUser = await User.findById(targetUserId);

  if (!targetUser) {
    return next(
      new AppError(
        `Cannot find User with this ${targetUserId} Id`,
        HTTP_STATUS.BAD_REQUEST,
      ),
    );
  }

  // to prevent following twice
  const hasFollowed = await Follow.findOne({
    follower: sourceUserId,
    following: targetUserId!,
  });

  if (hasFollowed) {
    return next(
      new AppError("Already following this user", HTTP_STATUS.BAD_REQUEST),
    );
  }

  const follow = await Follow.create({
    follower: sourceUserId,
    following: targetUserId,
    status: targetUser.privacy.isPrivateAccount ? "pending" : "accepted",
  });

  if (!targetUser.privacy.isPrivateAccount) {
    await User.findByIdAndUpdate(sourceUserId, {
      $inc: { followingCount: 1 },
    });
    await User.findByIdAndUpdate(targetUserId, {
      $inc: { followersCount: 1 },
    });
  }

  if (!targetUser.privacy.isPrivateAccount) {
    await Notification.createNotification({
      recipient: targetUserId,
      sender: sourceUserId,
      type: "follow",
      entityType: "user",
      entityId: sourceUserId,
      message: `${req.user.name} started following you`,
    });
  } else {
    await Notification.createNotification({
      recipient: targetUserId,
      sender: sourceUserId,
      type: "follow_request",
      entityType: "user",
      entityId: sourceUserId,
      message: `${req.user.name} sent you a follow request`,
    });
  }

  res.status(HTTP_STATUS.OK).json({
    status: "success",
    message: targetUser.privacy.isPrivateAccount
      ? "Follow request sent"
      : "User followed successfully",

    data: {
      follow: {
        status: follow.status,
        following: {
          _id: targetUser._id,
          name: targetUser.name,
          photo: targetUser.photo,
        },
      },
    },
  });
});

const unFollowUser = catchAsync(async (req, res, next) => {
  const sourceUserId = req.user._id;
  const targetUserId = parseObjectId(req.params.userId);

  if (!targetUserId) {
    return next(new AppError("Invalid userId", HTTP_STATUS.BAD_REQUEST));
  }

  const follow = await Follow.findOneAndDelete({
    follower: sourceUserId,
    following: targetUserId,
  });

  if (!follow) {
    return next(
      new AppError(
        "You aren't following this account",
        HTTP_STATUS.BAD_REQUEST,
      ),
    );
  }

  await User.findByIdAndUpdate(sourceUserId, { $inc: { followingCount: -1 } });
  await User.findByIdAndUpdate(targetUserId, { $inc: { followersCount: -1 } });

  res.status(HTTP_STATUS.ACCEPTED).json({
    status: "success",
    message: "Account unfollowed successfully",
  });
});

const acceptFollowRequests = catchAsync(async (req, res, next) => {
  const currentUserId = req.user._id;
  const requesterId = req.params.userId;

  if (!requesterId)
    return next(new AppError("Invalid userId", HTTP_STATUS.BAD_REQUEST));

  const follow = await Follow.findOneAndUpdate(
    { follower: requesterId, following: currentUserId, status: "pending" },
    { status: "accepted" },
    { new: true },
  );
  if (!follow)
    return next(
      new AppError("Cannot found follow request", HTTP_STATUS.BAD_REQUEST),
    );

  await Promise.all([
    User.updateOne({ _id: requesterId }, { $inc: { followingCount: 1 } }),
    User.updateOne({ _id: currentUserId }, { $inc: { followersCount: 1 } }),
  ]);
  await follow.save();

  await Notification.createNotification({
    recipient: requesterId,
    sender: currentUserId,
    type: "follow",
    entityType: "user",
    entityId: currentUserId,
    message: `${req.user.name} accepted your follow request`,
  });

  res.status(HTTP_STATUS.ACCEPTED).json({
    status: "success",
    message: "Follow request accepted",
  });
});

// @route   PUT /api/follow/:userId/reject
const rejectFollowRequests = catchAsync(async (req, res, next) => {
  const sourceUserId = req.user._id;
  const targetUserId = req.params.userId;

  if (!targetUserId)
    return next(new AppError("Invalid Id", HTTP_STATUS.BAD_REQUEST));

  const follow = await Follow.findOneAndDelete({
    follower: targetUserId,
    following: sourceUserId,
    status: "pending",
  });

  if (!follow)
    return next(
      new AppError("Cannot found follow request", HTTP_STATUS.BAD_REQUEST),
    );

  res.status(HTTP_STATUS.ACCEPTED).json({
    status: "success",
    message: "Follow request rejected",
  });
});
const getFollowRequests = catchAsync(async (req, res, next) => {
  const features = new APIFeatures(
    Follow.find({
      following: req.user._id,
      status: "pending",
    }),
    req.query,
  )
    .sort()
    .limitFields();

  const requests = await features.query.populate("follower", "name photo");

  res.status(HTTP_STATUS.OK).json({
    status: "success",
    data: {
      requests,
    },
  });
});
// @route GET network/follow/userId/status
const getFollowStats = catchAsync(async (req, res, next) => {
  const userId = req.params.userId;

  if (!userId) return next(new AppError("Invalid Id", HTTP_STATUS.BAD_REQUEST));

  const follow = await Follow.findOne({
    follower: req.user._id,
    following: userId,
  });
  const isFollowing = !!follow && follow.status === "accepted";
  const hasPendingRequest = !!follow && follow.status === "pending";

  res.status(HTTP_STATUS.OK).json({
    status: "success",
    data: {
      isFollowing,
      hasPendingRequest,
    },
  });
});

export {
  getFollowers,
  getFollowing,
  followUser,
  unFollowUser,
  acceptFollowRequests,
  rejectFollowRequests,
  getFollowRequests,
  getFollowStats,
};
