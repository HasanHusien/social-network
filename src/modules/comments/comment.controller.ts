import { isValidObjectId } from "mongoose";

import { catchAsync, AppError } from "../../utils/index.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { Comment } from "./comment.model.js";
import { Post } from "../posts/post.model.js";
import { deleteOne, updateOne } from "../../factories/crud.js";
import { likeOne } from "../../factories/resource.js";
import { Notification } from "../notifications/notification.model.js";

// @route POST /posts/:postId/comments
const createComment = catchAsync(async (req, res, next) => {
  const { postId } = req.params;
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
      entityType: "comment",
      entityId: comment._id,
      message,
    });
  }
  // if its a reply, also notify the parent comment author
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
        entityType: "comment",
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

// @route GET /posts/:postId/comments
const getComments = catchAsync(async (req, res, next) => {
  const postId = req.params.postId;
  const page: any = parseInt(req.query.page as string) || 1;
  const limit: any = parseInt(req.query.limit as string) || 10;

  if (!postId) {
    return next(new AppError("please provide postId", HTTP_STATUS.BAD_REQUEST));
  }

  const post = await Post.findById(postId);
  if (!post) {
    return next(
      new AppError(
        "Cannot find the post or postId is wrong",
        HTTP_STATUS.NOT_FOUND,
      ),
    );
  }

  const filter = {
    post: postId,
    parentComment: null, // one level
    active: true,
  };

  const comments = await Comment.find(filter)
    .populate("author", "name photo")
    .populate("post", "content")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  // const totalComments = await Comment.countDocuments(filter);

  res.status(HTTP_STATUS.OK).json({
    status: "success",
    result: comments.length,
    data: { comments },
    // pagination: {
    //   page: parseInt(page),
    //   limit: parseInt(limit),
    //   totalComments,
    //   pages: Math.ceil(totalComments / limit),
    // },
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
