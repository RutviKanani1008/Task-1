const { z } = require("zod");

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const loginSchema = registerSchema;

const todoCreateSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  status: z.enum(["pending", "completed"]).optional(),
});

const todoUpdateSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  status: z.enum(["pending", "completed"]).optional(),
});

module.exports = {
  registerSchema,
  loginSchema,
  todoCreateSchema,
  todoUpdateSchema,
};
