import { catchAsync } from "../../utils/catchAsync.js";
import { AppError } from "../../utils/appError.js";
import { HTTP_STATUS } from "../../constants/httpStatus.js";
import { Post } from "./post.model.js";
import { deleteOne, getAll, getOne, updateOne } from "../../factories/crud.js";
import { likeOne } from "../../factories/resource.js";
import { Notification } from "../notifications/notification.model.js";

const createPost = catchAsync(async (req, res, next) => {
  const { content, media, location, mentions = [] } = req.body;

  if (!content || !media) {
    return next(
      new AppError(
        "Post should have content and media",
        HTTP_STATUS.BAD_REQUEST,
      ),
    );
  }

  const post = await Post.create({
    author: req.user._id,
    content,
    media,
    location,
    mentions,
  });

  if (mentions.length > 0) {
    const mentionN = mentions.map((userId: string) => ({
      recipient: userId,
      sender: req.user._id,
      type: "mention",
      entityType: "post",
      entityId: post._id,
      message: `${req.user.name} mentioned you in post`,
    }));

    await Notification.insertMany(mentionN);
  }

  res.status(HTTP_STATUS.CREATED).json({
    status: "success",
    post,
  });
});

const getAllPosts = getAll(
  Post,
  { path: "author", select: "name photo" },
  "-likes -__v",
);
const getPost = getOne(
  Post,
  { path: "author", select: "name photo" },
  "-likes -__v",
);

const updatePost = updateOne(Post);
const deletePost = deleteOne(Post);
const likePost = likeOne(Post);

export { createPost, getPost, getAllPosts, updatePost, deletePost, likePost };
