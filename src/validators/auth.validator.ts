import { z } from "zod";

export const registerValidator = z.object({
  body: z
    .object({
      name: z.string().min(3, "Name is too short"),
      email: z.string().email("Invalid email"),
      password: z.string().min(8, "Password should be more strong"),
      passwordConfirm: z.string().min(1, "Confirm password is required"),
    })
    .refine((data) => data.password === data.passwordConfirm, {
      message: "passwords do not match",
      path: ["passwordConfirm"],
    }),
});

export const loginValidator = z.object({
  body: z.object({
    email: z.string().email("Invalid email"),
    password: z.string(),
  }),
});

export const updatePasswordValidator = z.object({
  body: z
    .object({
      currentPassword: z.string().min(8, "Please write your current password"),
      newPassword: z.string().min(8, "Please provide a strong password"),
      newPasswordConfirm: z.string(),
    })
    .refine((data) => data.newPassword === data.newPasswordConfirm, {
      message: "passwords do not match",
      path: ["newPasswordConfirm"],
    }),
});
