import { z } from "zod";

export const createCommentValidator = z.object({
  body: z.object({
    content: z
      .string()
      .trim()
      .min(1, "Comment content is required")
      .max(1000, "Comment content cannot exceed 1000 characters"),

    parentCommentId: z.hex().length(24, "Invalid parent comment id").nullish(),
  }),
});
