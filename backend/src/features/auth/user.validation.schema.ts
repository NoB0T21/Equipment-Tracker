import { object, z } from "zod";

export const registerUserSchema = z.object({
  username: z.string().min(2, "Name must be at least 2 characters"),
  password: z.string()
    .min(6, "Password must be at least 6 characters")
    .regex(/[A-Z]/, "Password must contain at least 1 uppercase letter")
    .regex(/[a-z]/, "Password must contain at least 1 lowercase letter")
    .regex(/[0-9]/, "Password must contain at least 1 number")
    .regex(/[^A-Za-z0-9]/, "Password must contain at least 1 special character")
});
export type registerUserBody = z.infer<typeof registerUserSchema>;