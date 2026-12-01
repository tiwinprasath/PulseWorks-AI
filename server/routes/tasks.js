import { Router } from "express";
import Task from "../models/Task.js";
import { ApiError } from "../errors.js";
import { createTaskSchema, objectIdSchema, updateTaskSchema, validateBody } from "../validation.js";

const router = Router();

router.get("/", async (req, res) => {
  const tasks = await Task.find().sort({ createdAt: -1 }).limit(100).lean();
  res.json({ data: tasks });
});

router.post("/", validateBody(createTaskSchema), async (req, res) => {
  const task = await Task.create(req.validatedBody);
  res.status(201).json({ data: task });
});

router.param("id", (req, res, next, id) => {
  const result = objectIdSchema.safeParse(id);
  if (!result.success) return next(new ApiError(400, "INVALID_ID", "The resource ID is invalid."));
  return next();
});

router.get("/:id", async (req, res) => {
  const task = await Task.findById(req.params.id).lean();
  if (!task) throw new ApiError(404, "NOT_FOUND", "Task not found.");
  res.json({ data: task });
});

router.patch("/:id", validateBody(updateTaskSchema), async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.validatedBody, {
    new: true,
    runValidators: true,
  }).lean();
  if (!task) throw new ApiError(404, "NOT_FOUND", "Task not found.");
  res.json({ data: task });
});

router.delete("/:id", async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) throw new ApiError(404, "NOT_FOUND", "Task not found.");
  res.status(204).end();
});

export default router;
