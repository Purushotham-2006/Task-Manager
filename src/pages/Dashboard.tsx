import { useState, useEffect } from "react";
import axios from "axios";
import { 
  CheckSquare, 
  Clock, 
  AlertCircle, 
  BarChart3, 
  Plus, 
  ArrowRight,
  TrendingUp,
  FolderLock,
  Sparkles
} from "lucide-react";
import { motion } from "motion/react";
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Legend 
} from "recharts";
import { Link } from "react-router-dom";
import { DashboardStats, Task } from "../types.js";
import { useAuth } from "../context/AuthContext.js";
import TaskModal from "../components/TaskModal.js";
import toast from "react-hot-toast";

// Animated Count-Up component
function AnimatedNumber({ value }: { value: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (end === 0) {
      setCount(0);
      return;
    }
    const duration = 650; // duration in ms
    const startTime = performance.now();

    const updateCount = (timestamp: number) => {
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutQuad curve
      const easeProgress = progress * (2 - progress);
      setCount(Math.floor(easeProgress * (end - start) + start));

      if (progress < 1) {
        requestAnimationFrame(updateCount);
      } else {
        setCount(end);
      }
    };

    requestAnimationFrame(updateCount);
  }, [value]);

  return <span>{count}</span>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showDemoMenu, setShowDemoMenu] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleSeedData = async (overwrite: boolean) => {
    try {
      setSeeding(true);
      const res = await axios.post("/api/tasks/seed", { overwrite });
      toast.success(res.data.message || "Seeded sample dashboard tasks!", { icon: "⚡" });
      setShowDemoMenu(false);
      fetchDashboardData();
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to load sample tasks");
    } finally {
      setSeeding(false);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const [statsRes, tasksRes] = await Promise.all([
        axios.get("/api/tasks/stats"),
        axios.get("/api/tasks?limit=5&sortBy=createdAt_desc")
      ]);
      setStats(statsRes.data);
      setRecentTasks(tasksRes.data.tasks);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();

    // Attach real-time sync listeners
    const handleRealtimeUpdate = () => {
      fetchDashboardData();
    };

    window.addEventListener("socket-task-update", handleRealtimeUpdate);
    return () => {
      window.removeEventListener("socket-task-update", handleRealtimeUpdate);
    };
  }, []);

  const handleCreateTask = async (taskData: any) => {
    try {
      await axios.post("/api/tasks", taskData);
      toast.success("Task created successfully!");
      fetchDashboardData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to create task");
    }
  };

  if (loading) {
    return (
      <div className="p-8 space-y-6">
        {/* Top greeting skeleton */}
        <div className="h-8 w-64 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
        {/* Stats row skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-100 dark:bg-slate-800/40 border border-slate-205 dark:border-slate-850 rounded-2xl animate-pulse" />
          ))}
        </div>
        {/* Charts and Lists row skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-slate-100 dark:bg-slate-800/40 border border-slate-205 dark:border-slate-850 rounded-2xl animate-pulse" />
          <div className="h-80 bg-slate-100 dark:bg-slate-800/40 border border-slate-205 dark:border-slate-850 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  // Chart Data preparation
  const chartData = [
    { name: "Pending", value: stats.pending, fill: "#ef4444" },
    { name: "In Progress", value: stats.inProgress, fill: "#f59e0b" },
    { name: "Completed", value: stats.completed, fill: "#10b981" },
  ].filter(d => d.value > 0);

  const statsCards = [
    {
      title: "Total Tasks",
      value: stats.total,
      icon: CheckSquare,
      color: "from-indigo-500 to-indigo-600",
      textColor: "text-indigo-600 dark:text-indigo-400",
      bgColor: "bg-indigo-50/70 dark:bg-indigo-950/20",
    },
    {
      title: "Completed",
      value: stats.completed,
      icon: CheckSquare,
      color: "from-emerald-400 to-emerald-600",
      textColor: "text-emerald-600 dark:text-emerald-400",
      bgColor: "bg-emerald-50/70 dark:bg-emerald-950/20",
    },
    {
      title: "In Progress",
      value: stats.inProgress,
      icon: TrendingUp,
      color: "from-amber-400 to-amber-600",
      textColor: "text-amber-600 dark:text-amber-400",
      bgColor: "bg-amber-50/70 dark:bg-amber-950/20",
    },
    {
      title: "Pending",
      value: stats.pending,
      icon: Clock,
      color: "from-rose-400 to-rose-600",
      textColor: "text-rose-600 dark:text-rose-400",
      bgColor: "bg-rose-50/70 dark:bg-rose-950/20",
    },
  ];

  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white text-xs px-3 py-2 rounded-lg border border-slate-700 shadow-xl">
          <p className="font-semibold">{payload[0].name}</p>
          <p className="text-slate-350">{payload[0].value} tasks ({Math.round((payload[0].value / stats.total) * 100)}%)</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6 md:p-8 space-y-8 animate-fade-in">
      {/* Top Banner Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Workspace Overview
          </h2>
          <p className="text-xs text-slate-525 dark:text-slate-400 mt-1">
            Real-time tracking of tasks status, progression and timeline.
          </p>
        </div>
        
        {/* Interactive Sandbox Seeder & Quick Add */}
        <div className="flex items-center space-x-3 relative">
          <div className="relative">
            <button
              onClick={() => setShowDemoMenu(!showDemoMenu)}
              className="inline-flex items-center px-4 py-2.5 rounded-xl border border-indigo-200 dark:border-indigo-905 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 text-sm font-semibold hover:bg-indigo-100/50 dark:hover:bg-indigo-955 transition-all cursor-pointer select-none"
            >
              <Sparkles className="w-4 h-4 mr-2 text-indigo-555 dark:text-indigo-400 animate-pulse" />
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
                    <h4 className="text-xs font-bold text-slate-850 dark:text-slate-105 tracking-tight flex items-center select-none">
                      <Sparkles className="w-3.5 h-3.5 mr-1.5 text-indigo-500" />
                      Initialize Sandbox Workspace
                    </h4>
                    <p className="text-[11px] text-slate-455 dark:text-slate-400 leading-relaxed font-semibold">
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
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center px-4.5 py-2.5 rounded-xl bg-indigo-650 dark:bg-indigo-554 text-white text-sm font-semibold hover:bg-indigo-700 dark:hover:bg-indigo-600 shadow-md shadow-indigo-150 dark:shadow-none cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Task
          </button>
        </div>
      </div>

      {/* Grid: Stat Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statsCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className="relative p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805/85 shadow-xs flex items-center justify-between"
            >
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-450 dark:text-slate-450 uppercase tracking-wider block">
                  {card.title}
                </span>
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight block">
                  <AnimatedNumber value={card.value} />
                </span>
              </div>
              <div className={`p-3 rounded-xl ${card.bgColor} ${card.textColor}`}>
                <Icon className="w-6 h-6" />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Grid: Charts + Recent Activity Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Column */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="lg:col-span-1 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805/85 shadow-xs flex flex-col h-[380px]"
        >
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center mb-4">
            <BarChart3 className="w-4 h-4 mr-2 text-indigo-550" />
            Task Distribution
          </h3>
          <div className="flex-1 flex items-center justify-center relative">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center p-6 space-y-2">
                <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">No active tasks</p>
                <p className="text-[11px] text-slate-400 dark:text-slate-600 max-w-xs leading-relaxed">
                  Plan tasks to populate statistics distribution chart.
                </p>
              </div>
            )}
            
            {/* Absolute Centered Stat */}
            {chartData.length > 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-black text-slate-900 dark:text-white leading-none">
                  {stats.total}
                </span>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-550 uppercase tracking-widest mt-1">
                  Active
                </span>
              </div>
            )}
          </div>

          {/* Custom Legends list */}
          {chartData.length > 0 && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-400">
              <div className="flex items-center">
                <span className="w-2 h-2 rounded-full bg-rose-500 mr-1.5" /> Pending
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 rounded-full bg-amber-500 mr-1.5" /> Progr
              </div>
              <div className="flex items-center">
                <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5" /> Compl
              </div>
            </div>
          )}
        </motion.div>

        {/* Recent Tasks List */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="lg:col-span-2 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805/85 shadow-xs flex flex-col h-[380px]"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center">
              <CheckSquare className="w-4 h-4 mr-2 text-indigo-550" />
              Recently Created Tasks
            </h3>
            <Link
              to="/tasks"
              className="group text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:opacity-80 flex items-center bubble"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {recentTasks.length > 0 ? (
              recentTasks.map((task) => {
                const priorityStyles = {
                  Low: "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30",
                  Medium: "bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30",
                  High: "bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30",
                };

                const statusColors = {
                  Pending: "bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-400",
                  "In Progress": "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-650 dark:text-indigo-400",
                  Completed: "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-650 dark:text-emerald-400",
                };

                return (
                  <motion.div
                    key={task.id}
                    whileHover={{ y: -2, zIndex: 1 }}
                    className="p-3.5 rounded-xl border border-slate-150 dark:border-slate-800/80 bg-slate-50/20 dark:bg-slate-900/30 flex items-center justify-between shadow-xs transition-shadow hover:shadow-xs group"
                  >
                    <div className="flex-1 min-w-0 pr-4">
                      <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                        {task.title}
                      </h4>
                      <p className="text-slate-450 dark:text-slate-400 text-xs truncate mt-0.5 max-w-lg">
                        {task.description || "No description provided"}
                      </p>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <span className={`text-[10px] font-bold px-2.5 py-0.8 rounded-lg ${priorityStyles[task.priority]}`}>
                        {task.priority}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.8 rounded-lg ${statusColors[task.status]}`}>
                        {task.status}
                      </span>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950/20 rounded-2xl text-indigo-650 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30">
                  <Sparkles className="w-8 h-8 animate-pulse" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Your task board is empty</p>
                  <p className="text-[11px] text-slate-450 dark:text-slate-400 mt-1 max-w-sm leading-relaxed">
                    Would you like to instantly load rich pre-populated demo data with varied priorities, statuses and dates?
                  </p>
                  <button
                    disabled={seeding}
                    onClick={() => handleSeedData(true)}
                    className="mt-3.5 inline-flex items-center px-4 py-1.8 text-xs font-bold bg-indigo-600 dark:bg-indigo-554 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    {seeding ? "Loading Workspace..." : "Load Sample Workspace Data"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Task Creation Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateTask}
      />
    </div>
  );
}
