import { useState } from "react";
import { z } from "zod";
import { CalendarDays, X } from "lucide-react";

const taskSchema = z.object({
  title: z.string().trim().min(3, "Add at least 3 characters to the title.").max(80, "Keep the title under 80 characters."),
  description: z.string().trim().max(240, "Description must be 240 characters or fewer."),
  priority: z.enum(["low", "medium", "high"]),
  project: z.string().min(1, "Choose a project."),
  assignee: z.string().min(1, "Choose a teammate."),
  dueDate: z.string().min(1, "Choose a due date.").refine((value) => {
    const date = new Date(`${value}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return !Number.isNaN(date.getTime()) && date >= today;
  }, "Due date must be today or later."),
}).strict();

const initialForm = {
  title: "",
  description: "",
  priority: "medium",
  project: "Website redesign",
  assignee: "Jordan Davis",
  dueDate: "",
};

export default function TaskForm({ onClose, onCreate }) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setSubmitError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = taskSchema.safeParse(form);
    if (!result.success) {
      const nextErrors = {};
      result.error.issues.forEach((issue) => {
        nextErrors[issue.path[0]] = issue.message;
      });
      setErrors(nextErrors);
      return;
    }

    try {
      onCreate(result.data);
      setForm(initialForm);
      setErrors({});
      onClose();
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "The task couldn't be created.");
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
        <div className="modal-heading">
          <div><span className="eyebrow">YOUR WORKSPACE</span><h2 id="task-modal-title">Create a task</h2></div>
          <button className="icon-button modal-close" onClick={onClose} aria-label="Close form"><X size={19} /></button>
        </div>
        <p className="modal-intro">Capture the next thing your team needs to get done.</p>
        <form onSubmit={handleSubmit} noValidate>
          <label className="form-field">
            <span>Task name <b>*</b></span>
            <input name="title" value={form.title} onChange={updateField} placeholder="e.g. Review homepage wireframes" maxLength={80} autoFocus aria-invalid={Boolean(errors.title)} />
            {errors.title && <small className="field-error">{errors.title}</small>}
          </label>
          <label className="form-field">
            <span>Description <em>Optional</em></span>
            <textarea name="description" value={form.description} onChange={updateField} placeholder="Add a little more context..." rows="3" maxLength={240} aria-invalid={Boolean(errors.description)} />
            <div className="field-foot"><small>{errors.description && <span className="field-error">{errors.description}</span>}</small><small>{form.description.length}/240</small></div>
          </label>
          <div className="form-row">
            <label className="form-field">
              <span>Priority <b>*</b></span>
              <select name="priority" value={form.priority} onChange={updateField}>
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
              </select>
            </label>
            <label className="form-field">
              <span>Due date <b>*</b></span>
              <div className="date-input-wrap"><input name="dueDate" type="date" value={form.dueDate} onChange={updateField} aria-invalid={Boolean(errors.dueDate)} /><CalendarDays size={15} /></div>
              {errors.dueDate && <small className="field-error">{errors.dueDate}</small>}
            </label>
          </div>
          <div className="form-row">
            <label className="form-field">
              <span>Project <b>*</b></span>
              <select name="project" value={form.project} onChange={updateField}>
                <option>Website redesign</option><option>Mobile app</option><option>Brand refresh</option>
              </select>
              {errors.project && <small className="field-error">{errors.project}</small>}
            </label>
            <label className="form-field">
              <span>Assignee <b>*</b></span>
              <select name="assignee" value={form.assignee} onChange={updateField}>
                <option>Jordan Davis</option><option>Sam Rivera</option><option>Morgan Lee</option><option>Alex Chen</option>
              </select>
              {errors.assignee && <small className="field-error">{errors.assignee}</small>}
            </label>
          </div>
          {submitError && <p className="submit-error" role="alert">{submitError}</p>}
          <div className="form-actions">
            <button type="button" className="button button--secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="button button--primary">Create task <span>↗</span></button>
          </div>
        </form>
      </section>
    </div>
  );
}
