const express = require("express");
const { authRequired } = require("../middlewares/auth");
const {
  createTodo,
  listTodos,
  getTodo,
  updateTodo,
  deleteTodo,
} = require("../controllers/todoController");

const router = express.Router();

router.use(authRequired);

router.post("/", createTodo);
router.get("/", listTodos);
router.get("/:id", getTodo);
router.put("/:id", updateTodo);
router.delete("/:id", deleteTodo);

module.exports = router;
