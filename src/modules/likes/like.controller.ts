import type { Request, Response } from "express";
import { APIFeatures, AppError, catchAsync } from "../../utils/index.js";
import { toggleLike } from "./like.service.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { Like } from "./like.model.js";
import { getModelLikes } from "../../factories/resource.js";

const togglePostLike = catchAsync(async (req, res, _next) => {
  const result = await toggleLike(req.user!._id, "Post", req.params.id);

  res.status(HTTP_STATUS.OK).json({ status: "success", data: result });
});

const toggleCommentLike = catchAsync(async (req, res, _next) => {
  const result = await toggleLike(req.user!.id, "Comment", req.params.id);
  res.status(HTTP_STATUS.OK).json({ status: "success", data: result });
});

const getPostLikes = getModelLikes("Post");
const getCommentLikes = getModelLikes("Comment");

export { togglePostLike, toggleCommentLike, getPostLikes, getCommentLikes };
