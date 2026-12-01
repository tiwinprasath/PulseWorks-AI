import { Router } from "express";
import User from "../models/User.js";
import { ApiError } from "../errors.js";
import { createUserSchema, objectIdSchema, updateUserSchema, validateBody } from "../validation.js";

const router = Router();

router.get("/", async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).limit(100).lean();
  res.json({ data: users });
});

router.post("/", validateBody(createUserSchema), async (req, res) => {
  const user = await User.create(req.validatedBody);
  res.status(201).json({ data: user });
});

router.param("id", (req, res, next, id) => {
  const result = objectIdSchema.safeParse(id);
  if (!result.success) return next(new ApiError(400, "INVALID_ID", "The resource ID is invalid."));
  return next();
});

router.get("/:id", async (req, res) => {
  const user = await User.findById(req.params.id).lean();
  if (!user) throw new ApiError(404, "NOT_FOUND", "User not found.");
  res.json({ data: user });
});

router.patch("/:id", validateBody(updateUserSchema), async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.validatedBody, {
    new: true,
    runValidators: true,
  }).lean();
  if (!user) throw new ApiError(404, "NOT_FOUND", "User not found.");
  res.json({ data: user });
});

router.delete("/:id", async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new ApiError(404, "NOT_FOUND", "User not found.");
  res.status(204).end();
});

export default router;
