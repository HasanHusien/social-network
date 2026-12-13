import { z } from "zod";

export const createPostValidator = z.object({
  body: z.object({
    content: z
      .string()
      .trim()
      .min(10, "Post content must be at least 10 characters")
      .max(2000, "Post content cannot exceed 2000 characters"),
    location: z.string(),
    media: z
      .array(
        z.object({
          type: z.enum(["image", "video"]),
          url: z.string().url(),
        }),
      )
      .max(10, "Max media size 10 items")
      .default([]),

    mentions: z
      .array(z.hex().length(24, "Invalid user id"))
      .max(20, "max mentions count is 20")
      .optional(),
  }),
});
