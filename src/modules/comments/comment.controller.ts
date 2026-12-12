import { isValidObjectId } from "mongoose";

import { catchAsync, AppError, APIFeatures } from "../../utils/index.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { Comment } from "./comment.model.js";
import { Post } from "../posts/post.model.js";
import { deleteOne, updateOne } from "../../factories/crud.js";
import { likeOne } from "../../factories/resource.js";
import { Notification } from "../notifications/notification.model.js";

const createComment = catchAsync(async (req, res, next) => {
  const postId = req.params.postId;
  const { content, parentCommentId } = req.body;

  if (typeof postId !== "string" || !isValidObjectId(postId)) {
    return next(new AppError("Invalid post ID", HTTP_STATUS.BAD_REQUEST));
  }

  const post = await Post.findById(postId);

  if (!post) {
    return next(new AppError("Cannot find post", HTTP_STATUS.NOT_FOUND));
  }

  let parentComment = null;
  if (parentCommentId) {
    parentComment = await Comment.findById(parentCommentId);
    if (!parentComment) {
      return next(
        new AppError("Cannot find this parent comment", HTTP_STATUS.NOT_FOUND),
      );
    }

    if (!parentComment.post.equals(postId)) {
      return next(
        new AppError(
          "Parent comment doesn't belong to this post",
          HTTP_STATUS.BAD_REQUEST,
        ),
      );
    }

    // only ine level for now
    if (parentComment.parentComment) {
      return next(
        new AppError("You cannot reply to a reply", HTTP_STATUS.BAD_REQUEST),
      );
    }
  }

  const comment = await Comment.create({
    author: req.user._id,
    post: postId,
    content,
    parentComment: parentComment ? parentCommentId : null,
  });

  if (parentComment)
    await Comment.findByIdAndUpdate(parentComment._id, {
      $inc: { repliesCount: 1 },
    });

  await Post.findByIdAndUpdate(postId, {
    $inc: { commentCount: 1 },
  });

  await comment.populate("author", "name photo");

  const isValid = req.user._id.toString() !== post.author.toString();
  const notificationType = parentCommentId ? "reply" : "comment";
  const message = parentCommentId
    ? `
  ${req.user.name} replied on your comment`
    : `${req.user.name} comment on your post`;

  if (isValid) {
    await Notification.createNotification({
      recipient: post.author,
      sender: req.user._id,
      type: notificationType,
      entityType: "Comment",
      entityId: comment._id,
      message,
    });
  }
  if (parentCommentId) {
    const parentComment = await Comment.findById(parentCommentId);

    if (!parentComment)
      return next(
        new AppError("Parent Comment not found", HTTP_STATUS.BAD_REQUEST),
      );

    if (
      parentComment.author.toString() !== req.user._id.toString() &&
      parentComment.author.toString() !== post.author.toString()
    ) {
      await Notification.createNotification({
        recipient: parentComment.author,
        sender: req.user._id,
        type: "reply",
        entityType: "Comment",
        entityId: comment._id,
        message: `${req.user.name} replied to your comment`,
      });
    }
  }

  res.status(HTTP_STATUS.OK).json({
    status: "success",
    data: { comment },
  });
});

const getComments = catchAsync(async (req, res, next) => {
  const postId = req.params.postId;

  if (!isValidObjectId(postId) || typeof postId !== "string") {
    return next(new AppError("Invalid post id", HTTP_STATUS.BAD_REQUEST));
  }

  const post = await Post.exists({ _id: postId });
  if (!post) {
    return next(
      new AppError(
        "Cannot find the post or postId is wrong",
        HTTP_STATUS.NOT_FOUND,
      ),
    );
  }

  const features = new APIFeatures(
    Comment.find({ post: postId, parentComment: null, active: true }),
    req.query,
  )
    .filter(["likes", "createdAt"])
    .sort()
    .limitFields(["content", "likes", "createdAt"])
    .paginate();

  const comments = await features.query.populate("author", "name photo");

  res.status(HTTP_STATUS.OK).json({
    status: "success",
    result: comments.length,
    data: { comments },
  });
});

const updateComment = updateOne(Comment);
const deleteComment = deleteOne(Comment);
const likeComment = likeOne(Comment);

export {
  createComment,
  getComments,
  updateComment,
  deleteComment,
  likeComment,
};
