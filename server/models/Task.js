import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 80 },
  description: { type: String, default: "", trim: true, maxlength: 240 },
  priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
  attachments: { type: [String], default: [] },
  documents: {
    type: [{
      name: { type: String, required: true },
      type: { type: String, required: true },
      url: { type: String, required: true },
    }],
    default: [],
  },
  project: { type: String, required: true, trim: true, maxlength: 80 },
  assignee: { type: String, required: true, trim: true, maxlength: 80 },
  dueDate: { type: Date, required: true },
  completed: { type: Boolean, default: false },
}, { timestamps: true, versionKey: false });

export default mongoose.model("Task", taskSchema);
