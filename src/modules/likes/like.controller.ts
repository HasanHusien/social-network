import type { Request, Response } from "express";
import { catchAsync } from "../../utils/index.js";
import { toggleLike } from "./like.service.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { Like } from "./like.model.js";

export const togglePostLike = catchAsync(async (req, res, _next) => {
  const result = await toggleLike(req.user!._id, "Post", req.params.id);

  res.status(HTTP_STATUS.OK).json({ status: "success", data: result });
});

export const toggleCommentLike = catchAsync(async (req, res, _next) => {
  const result = await toggleLike(req.user!.id, "Comment", req.params.id);
  res.status(HTTP_STATUS.OK).json({ status: "success", data: result });
});

