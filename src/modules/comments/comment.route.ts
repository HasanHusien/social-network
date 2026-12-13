import express from "express";
const router = express.Router();
import { deleteComment, updateComment } from "./comment.controller.js";
import { protect } from "../../middlewares/protect.js";
import {
  getCommentLikes,
  toggleCommentLike,
} from "../likes/like.controller.js";

router.use(protect);
router.route("/:id").patch(updateComment).delete(deleteComment);
router.patch("/:id/like", toggleCommentLike);
router.get("/:id/likes", getCommentLikes);

export default router;
