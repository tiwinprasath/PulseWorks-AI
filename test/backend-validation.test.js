import test from "node:test";
import assert from "node:assert/strict";
import {
  createTaskSchema,
  createUserSchema,
  updateTaskSchema,
  updateUserSchema,
} from "../server/validation.js";

test("task creation trims allowed fields and applies safe defaults", () => {
  const result = createTaskSchema.parse({
    title: "  Ship dashboard  ",
    project: " Website ",
    assignee: "Jordan Davis",
    dueDate: "2026-12-10",
  });

  assert.equal(result.title, "Ship dashboard");
  assert.equal(result.project, "Website");
  assert.equal(result.description, "");
  assert.equal(result.priority, "medium");
  assert.equal(result.completed, false);
});

test("task schemas reject operator keys, unknown fields, and invalid dates", () => {
  assert.equal(createTaskSchema.safeParse({
    title: "Ship dashboard",
    project: "Website",
    assignee: "Jordan Davis",
    dueDate: "2026-12-10",
    "$where": "true",
  }).success, false);
  assert.equal(createTaskSchema.safeParse({
    title: "Ship dashboard",
    project: "Website",
    assignee: "Jordan Davis",
    dueDate: "2026-02-30",
  }).success, false);
  assert.equal(updateTaskSchema.safeParse({}).success, false);
});

test("user schemas normalize email and reject unsupported properties", () => {
  const result = createUserSchema.parse({ name: "Jordan Davis", email: "  JORDAN@example.com " });
  assert.equal(result.email, "jordan@example.com");
  assert.equal(result.avatarColor, "profile");
  assert.equal(updateUserSchema.safeParse({ isAdmin: true }).success, false);
});
