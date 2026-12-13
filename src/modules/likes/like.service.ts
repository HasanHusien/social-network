import { Types } from "mongoose";
import { Post } from "../posts/post.model.js";
import { AppError } from "../../utils/appError.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { Like } from "./like.model.js";
import { Comment } from "../comments/comment.model.js";
import { Notification } from "../notifications/notification.model.js";

const getModel = (entityType: "Post" | "Comment") =>
  entityType === "Post" ? Post : Comment;

export const toggleLike = async (
  userId: string,
  entityType: "Post" | "Comment",
  entityId: any,
) => {
  if (!Types.ObjectId.isValid(entityId)) {
    throw new AppError("Invalid id", HTTP_STATUS.BAD_REQUEST);
  }

  const TargetModel: any = getModel(entityType);
  const target = await TargetModel.findOne({ _id: entityId });
  if (!target) {
    throw new AppError(`${entityType} not found`, HTTP_STATUS.NOT_FOUND);
  }

  const removed = await Like.findOneAndDelete({
    user: userId,
    entityType,
    entityId,
  });

  if (removed) {
    const updated = await TargetModel.findByIdAndUpdate(
      entityId,
      { $inc: { likesCount: -1 } },
      { new: true },
    );
    return { liked: false, likesCount: updated.likesCount };
  }

  try {
    await Like.create({ user: userId, entityType, entityId });
  } catch (err: any) {
    if (err.code === 11000) {
      return { liked: true, likesCount: target.likesCount };
    }
    throw err;
  }

  const updated = await TargetModel.findByIdAndUpdate(
    entityId,
    { $inc: { likesCount: 1 } },
    { new: true },
  );

  // update ...
  // await Notification.createNotification({
  //   recipient: target.author,
  //   sender: req.user._id!,
  //   type: "like",
  //   entityType,
  //   entityId: target._id,
  //   message: `${req.user!.name} gave you a like!`,
  // });
  return { liked: true, likesCount: updated.likesCount };
};
