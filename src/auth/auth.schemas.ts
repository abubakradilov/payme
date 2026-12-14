import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().trim().toLowerCase(),
  password: z.string().min(6).max(128),
});
export type RegisterDto = z.infer<typeof registerSchema>;

// Login'da parol qoidalari tekshirilmaydi: faqat bo'sh emasligi.
export const loginSchema = z.object({
  email: z.email().trim().toLowerCase(),
  password: z.string().min(1).max(128),
});
export type LoginDto = z.infer<typeof loginSchema>;
