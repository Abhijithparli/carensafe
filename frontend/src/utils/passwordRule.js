import { z } from "zod";

// Same rules as the API (backend auth.validation.js), for signup and password reset
export const PASSWORD_HINT = "8 or more characters, with a capital and a small letter, a number and a symbol (!@#$%^&*).";

export const passwordRule = z
  .string()
  .min(8, "Use at least 8 characters")
  .regex(/[A-Z]/, "Add a capital letter")
  .regex(/[a-z]/, "Add a small letter")
  .regex(/[0-9]/, "Add a number")
  .regex(/[!@#$%^&*]/, "Add a symbol: ! @ # $ % ^ & *");
