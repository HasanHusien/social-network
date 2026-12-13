import { HTTP_STATUS } from "../constants/httpStatus.js";
import { Follow } from "../modules/follows/follow.model.js";
import { User } from "../modules/index.js";
import { Like } from "../modules/likes/like.model.js";
import { APIFeatures, AppError, catchAsync } from "../utils/index.js";
import type { NextFunction, Request, Response } from "express";

const getModelLikes = (entityType: "Post" | "Comment") =>
  catchAsync(async (req, res, next) => {
    const id = req.params.id;
    if (!id) return next(new AppError("Invalid id", HTTP_STATUS.NOT_FOUND));

    const features = new APIFeatures(
      Like.find({
        entityType,
        entityId: id,
      }),
      req.query,
    )
      .sort()
      .limitFields()
      .paginate();

    const likes = await features.query.populate("user", "name photo");

    res.status(HTTP_STATUS.OK).json({
      status: "success",
      likesCount: likes.length,
      data: {
        likes,
      },
    });
  });

const getFollowList = (type: any) =>
  catchAsync(async (req, res, next) => {
    const { userId } = req.params;

    if (!userId) {
      return next(new AppError("Invalid userId", HTTP_STATUS.BAD_REQUEST));
    }

    if (type !== "followers" && type !== "following")
      return next(new AppError("Invalid type", HTTP_STATUS.BAD_REQUEST));

    const matchField = type === "followers" ? "following" : "follower";
    const populateField = type === "followers" ? "follower" : "following";

    const user = await User.findById(userId);
    if (!user)
      return next(new AppError("Cannot find the user", HTTP_STATUS.NOT_FOUND));

    const isOwner = req.user._id.equals(userId);

    if (user.privacy.isPrivateAccount && !isOwner) {
      const isFollowing = await Follow.exists({
        follower: req.user._id,
        following: userId,
        status: "accepted",
      });

      if (!isFollowing)
        return next(new AppError("Account is private", HTTP_STATUS.FORBIDDEN));
    }

    const features = new APIFeatures(
      Follow.find({ [matchField]: userId, status: "accepted" }),
      req.query,
    )
      .filter()
      .sort()
      .limitFields()
      .paginate();

    const list = await features.query.populate(populateField, "name photo");

    res.status(HTTP_STATUS.OK).json({
      status: "success",
      result: list.length,
      data: { [type]: list },
    });
  });

export { getModelLikes, getFollowList };
