import mongoose from "mongoose";

const TaskSchema = new mongoose.Schema({
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Project",
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ""
  },
  status: {
    type: String,
    enum: ["todo", "in-progress", "done"],
    default: "todo"
  },
  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium"
  },
  // ✅ NEW: Visual Color Tag
  color: {
    type: String,
    default: "blue" // blue, red, green, yellow, purple
  },
  dueDate: {
    type: Date,
    default: null
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  }
}, { timestamps: true });

// ✅ Indexes for Kanban board performance
TaskSchema.index({ project: 1, status: 1 }); // Filter tasks by status in a project
TaskSchema.index({ assignedTo: 1 }); // "My Tasks" view
TaskSchema.index({ dueDate: 1 }); // Upcoming deadlines

export default mongoose.models.Task || mongoose.model("Task", TaskSchema);