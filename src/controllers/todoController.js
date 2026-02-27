const prisma = require("../utils/db");
const { todoCreateSchema, todoUpdateSchema } = require("../utils/validators");

async function createTodo(req, res) {
  const parsed = todoCreateSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ errors: parsed.error.flatten() });

  const todo = await prisma.todo.create({
    data: { ...parsed.data, userId: req.user.id },
  });

  return res.status(201).json(todo);
}

async function listTodos(req, res) {
  const todos = await prisma.todo.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: "desc" },
  });
  return res.json(todos);
}

async function getTodo(req, res) {
  const todo = await prisma.todo.findFirst({
    where: { id: req.params.id, userId: req.user.id }, // ✅ IDOR protection
  });
  if (!todo) return res.status(404).json({ message: "Todo not found" });
  return res.json(todo);
}

async function updateTodo(req, res) {
  const parsed = todoUpdateSchema.safeParse(req.body);
  if (!parsed.success)
    return res.status(400).json({ errors: parsed.error.flatten() });

  const existing = await prisma.todo.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!existing) return res.status(404).json({ message: "Todo not found" });

  const updated = await prisma.todo.update({
    where: { id: existing.id },
    data: parsed.data,
  });

  return res.json(updated);
}

async function deleteTodo(req, res) {
  const existing = await prisma.todo.findFirst({
    where: { id: req.params.id, userId: req.user.id },
  });
  if (!existing) return res.status(404).json({ message: "Todo not found" });

  await prisma.todo.delete({ where: { id: existing.id } });
  return res.status(204).send();
}

module.exports = { createTodo, listTodos, getTodo, updateTodo, deleteTodo };
