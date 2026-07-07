import { z } from "zod";

export const signupSchema = z.object({
  firstName: z.string().min(1, "First name is required").max(100),
  lastName: z.string().min(1, "Last name is required").max(100),
  email: z.email("Please enter a valid email address").max(200),
  phone: z.string().max(30).nullable(),
});

export type SignupInput = z.infer<typeof signupSchema>;
