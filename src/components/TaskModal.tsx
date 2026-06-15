import React, { useState, useEffect } from "react";
import { X, Calendar, AlertTriangle, ListTodo, Clipboard, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Task } from "../types.js";
import toast from "react-hot-toast";

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task?: Task | null; // If provided, we're in edit mode
  onSubmit: (data: {
    title: string;
    description: string;
    priority: "Low" | "Medium" | "High";
    status: "Pending" | "In Progress" | "Completed";
    dueDate: string;
  }) => Promise<void>;
}

export default function TaskModal({ isOpen, onClose, task, onSubmit }: TaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [status, setStatus] = useState<"Pending" | "In Progress" | "Completed">("Pending");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Initialize fields on edit mode or empty in create mode
  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setPriority(task.priority);
      setStatus(task.status);
      // Format 2026-06-14T06:53:30.000Z to YYYY-MM-DD
      const dateStr = task.dueDate ? task.dueDate.split("T")[0] : "";
      setDueDate(dateStr);
    } else {
      setTitle("");
      setDescription("");
      setPriority("Medium");
      setStatus("Pending");
      // Set default date to today
      const today = new Date().toISOString().split("T")[0];
      setDueDate(today);
    }
  }, [task, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please enter a task title");
      return;
    }
    if (!dueDate) {
      toast.error("Please select a due date");
      return;
    }

    try {
      setSubmitting(true);
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        dueDate: new Date(dueDate).toISOString(),
      });
      onClose();
    } catch (error: any) {
      toast.error(error.message || "Something went wrong saving the task");
    } finally {
      setSubmitting(false);
    }
  };

  const priorityColors = {
    Low: "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-405 border border-emerald-200 dark:border-emerald-800/40",
    Medium: "bg-amber-50 dark:bg-amber-950/30 text-amber-750 dark:text-amber-405 border border-amber-200 dark:border-amber-800/40",
    High: "bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-405 border border-rose-250 dark:border-rose-855/40",
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
            className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805 shadow-2xl p-6 md:p-8"
          >
            {/* Top Close Button */}
            <button
              onClick={onClose}
              className="absolute right-4 top-4 p-2 rounded-xl text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer focus:outline-hidden"
              aria-label="Close Modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-650 dark:text-indigo-400 border border-indigo-100/20">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 tracking-tight">
                  {task ? "Edit Task Details" : "Create New Task"}
                </h3>
                <p className="text-xs text-slate-450 dark:text-slate-400">
                  {task ? "Make improvements to your task attributes" : "Plan and assign structural items to yourself"}
                </p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Task Title */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-450 dark:text-slate-400 mb-1.5 flex items-center">
                  <Clipboard className="w-3.5 h-3.5 mr-1 text-slate-400" />
                  Task Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Design Landing Page Mockup"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-transparent px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden transition-colors"
                />
              </div>

              {/* Task Description */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-450 dark:text-slate-400 mb-1.5 flex items-center">
                  <ListTodo className="w-3.5 h-3.5 mr-1 text-slate-400" />
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe the objectives or notes of this task..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-transparent px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden transition-colors resize-none"
                />
              </div>

              {/* Grid: Priority + Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Due Date */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-450 dark:text-slate-400 mb-1.5 flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-transparent px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden transition-colors dark:color-scheme-dark"
                  />
                </div>

                {/* Status Selection */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-450 dark:text-slate-400 mb-1.5 flex items-center">
                    <AlertTriangle className="w-3.5 h-3.5 mr-1 text-slate-400" />
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-hidden transition-colors"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              {/* Priority Pills Selector */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-450 dark:text-slate-400 mb-2">
                  Priority level
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {(["Low", "Medium", "High"] as const).map((level) => {
                    const active = priority === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setPriority(level)}
                        className={`py-2 rounded-xl text-xs font-semibold tracking-wide transition-all border flex items-center justify-center cursor-pointer ${
                          active
                            ? priorityColors[level] + " shadow-sm ring-1 ring-offset-0 ring-indigo-500/10"
                            : "border-slate-205 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-505 dark:text-slate-400 bg-transparent"
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full mr-2 bg-current" />
                        {level}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit / Cancel Buttons */}
              <div className="flex items-center space-x-3 pt-4 border-t border-slate-100 dark:border-slate-800/60 justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-550 dark:text-slate-400 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 dark:bg-indigo-550 text-white text-sm font-medium hover:bg-indigo-700 dark:hover:bg-indigo-600 shadow-lg shadow-indigo-150 dark:shadow-none disabled:opacity-50 flex items-center cursor-pointer font-semibold transition-colors"
                >
                  {submitting ? "Saving..." : task ? "Update Task" : "Create Task"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
