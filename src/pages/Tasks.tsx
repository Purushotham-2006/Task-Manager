import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { 
  Plus, 
  Search, 
  SlidersHorizontal, 
  Grid, 
  List, 
  Calendar, 
  Clock, 
  Edit3, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  Circle,
  FileSpreadsheet,
  AlertCircle,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Task } from "../types.js";
import TaskModal from "../components/TaskModal.js";
import DeleteConfirmModal from "../components/DeleteConfirmModal.js";
import toast from "react-hot-toast";

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 6, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [showDemoMenu, setShowDemoMenu] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleSeedData = async (overwrite: boolean) => {
    try {
      setSeeding(true);
      const res = await axios.post("/api/tasks/seed", { overwrite });
      toast.success(res.data.message || "Seeded sample tasks successfully!", { icon: "⚡" });
      setShowDemoMenu(false);
      fetchTasks();
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to load sample tasks");
    } finally {
      setSeeding(false);
    }
  };

  // Filter, Sort & Search States
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [priority, setPriority] = useState("All");
  const [sortBy, setSortBy] = useState("createdAt_desc");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Debouncing Search Input
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset page on search trigger
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Modals States
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  // Fetching Method
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/tasks", {
        params: {
          search: debouncedSearch,
          status,
          priority,
          sortBy,
          page,
          limit: 6
        }
      });
      setTasks(res.data.tasks);
      setPagination(res.data.pagination);
    } catch (error) {
      console.error("Error loading tasks:", error);
      toast.error("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [debouncedSearch, status, priority, sortBy, page]);

  // Sync real-time updates instantly
  useEffect(() => {
    const handleRealtimeUpdate = () => {
      fetchTasks();
    };
    window.addEventListener("socket-task-update", handleRealtimeUpdate);
    return () => {
      window.removeEventListener("socket-task-update", handleRealtimeUpdate);
    };
  }, [debouncedSearch, status, priority, sortBy, page]);

  // CRUD Actions
  const handleCreateOrUpdateTask = async (taskData: any) => {
    try {
      if (activeTask) {
        // Edit Mode
        await axios.put(`/api/tasks/${activeTask.id}`, taskData);
        toast.success("Task updated successfully!");
      } else {
        // Create Mode
        await axios.post("/api/tasks", taskData);
        toast.success("Task created successfully!");
      }
      fetchTasks();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to save task");
    }
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      await axios.delete(`/api/tasks/${taskToDelete.id}`);
      fetchTasks();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete task");
    }
  };

  // Quick State Modification Toggles
  const handleToggleCompleted = async (task: Task) => {
    try {
      const nextStatus = task.status === "Completed" ? "Pending" : "Completed";
      await axios.patch(`/api/tasks/${task.id}/status`, { status: nextStatus });
      fetchTasks();
    } catch (error) {
      console.error("Failed to quick toggle status:", error);
      toast.error("Could not update status");
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      await axios.patch(`/api/tasks/${taskId}/status`, { status: newStatus });
      fetchTasks();
    } catch (error) {
      console.error("Failed to patch status:", error);
      toast.error("Could not change task status");
    }
  };

  const getPriorityStyle = (level: "Low" | "Medium" | "High") => {
    switch (level) {
      case "Low":
        return "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-800/40";
      case "Medium":
        return "bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border-amber-100 dark:border-amber-800/40";
      case "High":
        return "bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border-rose-100 dark:border-rose-800/40";
    }
  };

  const getStatusStyle = (status: "Pending" | "In Progress" | "Completed") => {
    switch (status) {
      case "Pending":
        return "bg-slate-100 dark:bg-slate-805 text-slate-600 dark:text-slate-400";
      case "In Progress":
        return "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400";
      case "Completed":
        return "bg-emerald-55 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-351";
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 animate-fade-in flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Top action row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-905 dark:text-white">Task Board</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Search, filter, arrange, and manage your objectives smoothly.
          </p>
        </div>
        
        {/* Buttons and view swaps */}
        <div className="flex items-center space-x-3 relative">
          {/* Grid/List toggler */}
          <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-xl p-0.8 bg-white dark:bg-slate-900 shadow-3xs overflow-hidden">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.8 rounded-lg cursor-pointer transition-colors ${
                viewMode === "grid"
                  ? "bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-white"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              }`}
              title="Grid view"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.8 rounded-lg cursor-pointer transition-colors ${
                viewMode === "list"
                  ? "bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-white"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              }`}
              title="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Interactive Sandbox Seeder */}
          <div className="relative">
            <button
              onClick={() => setShowDemoMenu(!showDemoMenu)}
              className="inline-flex items-center px-4 py-2.5 rounded-xl border border-indigo-200 dark:border-indigo-905 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 text-sm font-semibold hover:bg-indigo-100/50 dark:hover:bg-indigo-955 transition-all cursor-pointer select-none"
            >
              <Sparkles className="w-4 h-4 mr-2 text-indigo-555 dark:text-indigo-300 animate-pulse" />
              Demo Data
            </button>

            {showDemoMenu && (
              <>
                <div 
                  className="fixed inset-0 z-40 bg-transparent" 
                  onClick={() => setShowDemoMenu(false)} 
                />
                
                <div className="absolute right-0 mt-2.5 w-76 p-4.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805/85 shadow-2xl z-50 animate-fade-in space-y-3">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-850 dark:text-slate-105 tracking-tight flex items-center select-none/none">
                      <Sparkles className="w-3.5 h-3.5 mr-1.5 text-indigo-505" />
                      Initialize Sandbox Workspace
                    </h4>
                    <p className="text-[11px] text-slate-455 dark:text-slate-400 leading-relaxed font-semibold text-left">
                      Load 8 professionally pre-populated work tasks modeling diverse priorities, statuses, and overdue/upcoming timelines.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      disabled={seeding}
                      onClick={() => handleSeedData(true)}
                      className="px-3 py-1.8 text-[11.5px] font-bold text-center text-white bg-indigo-600 dark:bg-indigo-550 hover:bg-indigo-700 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {seeding ? "Loading..." : "Replace Slate"}
                    </button>
                    <button
                      disabled={seeding}
                      onClick={() => handleSeedData(false)}
                      className="px-3 py-1.8 text-[11.5px] font-bold text-center text-slate-705 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {seeding ? "Loading..." : "Append Data"}
                    </button>
                  </div>
                  
                  <p className="text-[9px] font-mono text-slate-400 dark:text-slate-500 text-center uppercase tracking-wider scale-95 border-t border-slate-100 dark:border-slate-805/40 pt-1.5 select-none">
                    Real-time Socket Sync Active
                  </p>
                </div>
              </>
            )}
          </div>

          <button
            onClick={() => {
              setActiveTask(null);
              setIsTaskModalOpen(true);
            }}
            className="inline-flex items-center px-4.5 py-2.5 rounded-xl bg-indigo-600 dark:bg-indigo-550 text-white text-sm font-semibold hover:bg-indigo-700 dark:hover:bg-indigo-600 shadow-md shadow-indigo-100 dark:shadow-none transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Task
          </button>
        </div>
      </div>

      {/* Query Filters Dashboard Pane */}
      <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805/85 rounded-2xl p-4.5 shadow-3xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search bar */}
          <div className="relative md:col-span-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search title or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-transparent pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-650 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden transition-all"
            />
          </div>

          {/* Status select filter */}
          <div className="flex items-center space-x-2">
            <label className="text-xs font-semibold text-slate-450 dark:text-slate-400 shrink-0 uppercase tracking-wider">Status</label>
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-700 dark:text-slate-350 focus:outline-hidden"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {/* Priority filter */}
          <div className="flex items-center space-x-2">
            <label className="text-xs font-semibold text-slate-450 dark:text-slate-400 shrink-0 uppercase tracking-wider">Priority</label>
            <select
              value={priority}
              onChange={(e) => { setPriority(e.target.value); setPage(1); }}
              className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-705 dark:text-slate-350 focus:outline-hidden"
            >
              <option value="All">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          {/* Sort selection */}
          <div className="flex items-center space-x-2">
            <label className="text-xs font-semibold text-slate-450 dark:text-slate-400 shrink-0 uppercase tracking-wider">Sort</label>
            <select
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
              className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-705 dark:text-slate-350 focus:outline-hidden"
            >
              <option value="createdAt_desc">Newest First</option>
              <option value="createdAt_asc">Oldest First</option>
              <option value="dueDate_asc">Due Date (Soonest)</option>
              <option value="dueDate_desc">Due Date (Latest)</option>
              <option value="priority_desc">Priority (High to Low)</option>
              <option value="priority_asc">Priority (Low to High)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Task Items Content Pane */}
      <div className="flex-1">
        {loading ? (
          /* Skeletons loader */
          <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" : "space-y-4"}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-44 bg-slate-100 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-850 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : tasks.length > 0 ? (
          viewMode === "grid" ? (
            /* GRID VIEW */
            <motion.div 
              layout 
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {tasks.map((task) => (
                  <motion.div
                    layout
                    key={task.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.25 }}
                    whileHover={{ y: -4, shadow: "md" }}
                    className="p-5 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805/85 rounded-2xl shadow-3xs flex flex-col justify-between group transition-shadow hover:shadow-lg relative overflow-hidden"
                  >
                    {/* Status Top border line tag */}
                    <div className={`absolute top-0 left-0 right-0 h-[3.5px] ${
                      task.status === "Completed" ? "bg-emerald-500" : task.status === "In Progress" ? "bg-indigo-500" : "bg-slate-350 dark:bg-slate-700"
                    }`} />

                    <div>
                      {/* Priority pill + Title card row */}
                      <div className="flex items-start justify-between mb-3 pt-1">
                        <div className="flex items-center space-x-2 min-w-0 flex-1 pr-2">
                          {/* Quick trigger complete checkbox */}
                          <button
                            onClick={() => handleToggleCompleted(task)}
                            className="bg-transparent text-slate-400 dark:text-slate-650 hover:text-indigo-600 dark:hover:text-indigo-400 p-0.5 rounded-lg shrink-0 cursor-pointer transition-colors"
                            title={task.status === "Completed" ? "Mark incomplete" : "Mark completed"}
                          >
                            {task.status === "Completed" ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-505 dark:text-emerald-400 fill-emerald-50/20 dark:fill-none" />
                            ) : (
                              <Circle className="w-5 h-5" />
                            )}
                          </button>
                      
                          <h3 className={`text-[14.5px] font-bold tracking-tight text-slate-850 dark:text-slate-50 truncate transition-colors ${
                            task.status === "Completed" ? "line-through text-slate-400 dark:text-slate-550 font-medium" : "group-hover:text-indigo-650 dark:group-hover:text-indigo-450"
                          }`}>
                            {task.title}
                          </h3>
                        </div>
                        {/* Priority indicator */}
                        <span className={`text-[9px] font-black tracking-wider uppercase px-2 py-0.5 border rounded-md shrink-0 select-none ${getPriorityStyle(task.priority)}`}>
                          {task.priority}
                        </span>
                      </div>

                      {/* Description wrapper */}
                      <p className={`text-xs leading-relaxed line-clamp-3 mb-4 pl-1 ${
                        task.status === "Completed" ? "text-slate-400 dark:text-slate-600" : "text-slate-525 dark:text-slate-400"
                      }`}>
                        {task.description || "No description provided."}
                      </p>
                    </div>

                    {/* Bottom Metadata & Tools Row */}
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/60 pl-1 mt-2">
                      <div className="flex items-center space-x-1 text-slate-450 dark:text-slate-500 text-[11px] font-medium">
                        <Calendar className="w-3.5 h-3.5 mr-1" />
                        <span>{new Date(task.dueDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                      </div>

                      <div className="flex items-center space-x-1">
                        {/* Selector dropdown within card for status inline change */}
                        <select
                          value={task.status}
                          onChange={(e) => handleStatusChange(task.id, e.target.value)}
                          className={`text-[10px] font-bold px-2 py-0.8 rounded-lg cursor-pointer border-none focus:ring-0 focus:outline-hidden shrink-0 uppercase tracking-wide mr-2 ${getStatusStyle(task.status)}`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>

                        {/* Edit Button */}
                        <button
                          onClick={() => {
                            setActiveTask(task);
                            setIsTaskModalOpen(true);
                          }}
                          className="p-1.8 text-slate-400 hover:text-slate-750 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-lg cursor-pointer transition-colors"
                          title="Edit Task"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {/* Delete Button */}
                        <button
                          onClick={() => {
                            setTaskToDelete(task);
                            setIsDeleteModalOpen(true);
                          }}
                          className="p-1.8 text-slate-400 hover:text-rose-650 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg cursor-pointer transition-colors"
                          title="Delete Task"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            /* LIST VIEW */
            <motion.div 
              layout 
              className="space-y-3.5"
            >
              <AnimatePresence mode="popLayout">
                {tasks.map((task) => (
                  <motion.div
                    layout
                    key={task.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                    whileHover={{ scale: 1.005 }}
                    className="p-4 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805/85 rounded-xl shadow-3xs flex items-center justify-between gap-4 group transition-all"
                  >
                    {/* Left: Checkmark + Task description and metadata */}
                    <div className="flex items-center space-x-3.5 min-w-0 flex-1">
                      <button
                        onClick={() => handleToggleCompleted(task)}
                        className="bg-transparent text-slate-400 dark:text-slate-650 hover:text-indigo-650 dark:hover:text-indigo-400 shrink-0 cursor-pointer p-0.5"
                        title={task.status === "Completed" ? "Mark incomplete" : "Mark completed"}
                      >
                        {task.status === "Completed" ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-505 dark:text-emerald-400 fill-emerald-50/20 dark:fill-none" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <div className="flex items-center space-x-2">
                          <h3 className={`text-sm font-bold truncate text-slate-805 dark:text-slate-105 ${
                            task.status === "Completed" ? "line-through text-slate-400 dark:text-slate-550 font-semibold" : "group-hover:text-indigo-600 dark:group-hover:text-indigo-405"
                          }`}>
                            {task.title}
                          </h3>
                          <span className={`text-[8px] font-extrabold tracking-wider uppercase px-1.8 py-0.2 border rounded-md shrink-0 select-none ${getPriorityStyle(task.priority)}`}>
                            {task.priority}
                          </span>
                        </div>
                        <p className="text-slate-450 dark:text-slate-400 text-xs mt-1 truncate max-w-xl">
                          {task.description || "No description provided."}
                        </p>
                      </div>
                    </div>

                    {/* Right: metadata + drop change status dropdown + control utilities */}
                    <div className="flex items-center space-x-4 shrink-0">
                      {/* Date details */}
                      <span className="hidden sm:flex items-center text-slate-450 dark:text-slate-500 text-[11px] font-semibold select-none bg-slate-50/50 dark:bg-slate-950/20 px-2.2 py-1.2 rounded-lg border border-slate-200/40 dark:border-slate-805/40">
                        <Calendar className="w-3.5 h-3.5 mr-1" />
                        {new Date(task.dueDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      </span>

                      {/* Dropdown status changing wrapper */}
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                        className={`text-[9.5px] font-extrabold px-2 py-0.8 rounded-lg cursor-pointer border-none focus:ring-0 focus:outline-hidden shrink-0 uppercase tracking-wider ${getStatusStyle(task.status)}`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>

                      {/* Tool Controls */}
                      <div className="flex items-center space-x-1.5 opacity-85 group-hover:opacity-100">
                        <button
                          onClick={() => {
                            setActiveTask(task);
                            setIsTaskModalOpen(true);
                          }}
                          className="p-1 px-1.8 rounded-lg text-slate-400 hover:text-slate-750 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setTaskToDelete(task);
                            setIsDeleteModalOpen(true);
                          }}
                          className="p-1 px-1.8 rounded-lg text-slate-400 hover:text-rose-650 hover:bg-rose-50 dark:hover:bg-rose-950/20 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )
        ) : (
          /* Empty board illustration placeholder */
          <div className="h-96 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl flex flex-col items-center justify-center p-8 text-center bg-white dark:bg-slate-900/40">
            <div className="p-4 bg-indigo-50 dark:bg-indigo-950/20 rounded-full text-indigo-600 dark:text-indigo-400 mb-4 shadow-xs">
              <Sparkles className="w-8 h-8 animate-pulse" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Your task board is empty</h3>
            <p className="text-xs text-slate-455 dark:text-slate-400 mt-2 max-w-sm leading-relaxed">
              Plan something amazing today, or kickstart your workspace instantly by seeding dynamic sample data.
            </p>
            <div className="mt-4.5 flex items-center justify-center space-x-3 select-none">
              <button
                onClick={() => {
                  setActiveTask(null);
                  setIsTaskModalOpen(true);
                }}
                className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-805 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-350 text-xs font-bold transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                Create Task
              </button>
              <button
                disabled={seeding}
                onClick={() => handleSeedData(true)}
                className="inline-flex items-center px-4 py-2 rounded-xl bg-indigo-600 dark:bg-indigo-554 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer disabled:opacity-50"
              >
                {seeding ? "Loading Workspace..." : "Load Demo Data"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Pagination row */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-5 mt-4 select-none">
          <p className="text-xs font-semibold text-slate-450 dark:text-slate-455">
            Showing <span className="font-bold text-slate-705 dark:text-slate-350">{tasks.length}</span> of <span className="font-bold text-slate-705 dark:text-slate-350">{pagination.total}</span> items
          </p>

          <div className="flex items-center space-x-1.5 font-semibold text-sm">
            <button
              onClick={() => setPage((p) => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-855 disabled:opacity-40 cursor-pointer text-slate-600 dark:text-slate-400 shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => setPage(pageNum)}
                className={`w-9 h-9 rounded-xl text-xs transition-all cursor-pointer ${
                  page === pageNum
                    ? "bg-indigo-600 dark:bg-indigo-550 text-white font-bold shadow-md shadow-indigo-100 dark:shadow-none"
                    : "border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-855 bg-transparent"
                }`}
              >
                {pageNum}
              </button>
            ))}

            <button
              onClick={() => setPage((p) => Math.min(p + 1, pagination.totalPages))}
              disabled={page === pagination.totalPages}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-855 disabled:opacity-40 cursor-pointer text-slate-600 dark:text-slate-400 shrink-0"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Task Creation & Updating Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setActiveTask(null);
        }}
        task={activeTask}
        onSubmit={handleCreateOrUpdateTask}
      />

      {/* Delete task confirmation dialog */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setTaskToDelete(null);
        }}
        onConfirm={handleDeleteTask}
        taskTitle={taskToDelete ? taskToDelete.title : ""}
      />
    </div>
  );
}
