import { useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { 
  LayoutDashboard, 
  CheckSquare, 
  UserCircle, 
  LogOut, 
  X,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation();
  const { user, logout } = useAuth();

  const menuItems = [
    {
      path: "/dashboard",
      name: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      path: "/tasks",
      name: "Tasks",
      icon: CheckSquare,
    },
    {
      path: "/profile",
      name: "User Profile",
      icon: UserCircle,
    },
  ];

  const handleLogout = () => {
    logout();
    onClose();
  };

  const isActive = (path: string) => location.pathname === path;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 border-r border-slate-200/80 dark:border-slate-800/80">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200/85 dark:border-slate-800/85">
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white shadow-md shadow-indigo-200 dark:shadow-none">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-slate-950 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
            TaskCraft
          </span>
        </div>
        {/* Mobile close button */}
        <button
          onClick={onClose}
          className="md:hidden p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-850"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* User Info Card */}
      {user && (
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800/60 bg-slate-100/50 dark:bg-slate-900/30 m-3 rounded-2xl">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-semibold text-base border border-indigo-200/20">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                {user.name}
              </h4>
              <p className="text-xs text-slate-450 dark:text-slate-400 truncate">
                {user.email}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Active = isActive(item.path);
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={`group flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 relative ${
                Active
                  ? "text-indigo-650 dark:text-white bg-indigo-50/70 dark:bg-slate-900 shadow-xs border border-indigo-100/10 dark:border-slate-800"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/70 dark:hover:bg-slate-900/40"
              }`}
            >
              {Active && (
                <motion.div
                  layoutId="activeSideBarTab"
                  className="absolute left-0 top-3 bottom-3 w-1 bg-indigo-600 dark:bg-indigo-500 rounded-r-md"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <Icon
                className={`w-5 h-5 mr-3.5 transition-colors duration-300 ${
                  Active
                    ? "text-indigo-650 dark:text-indigo-450"
                    : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                }`}
              />
              {item.name}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-slate-200/80 dark:border-slate-800/80">
        <button
          onClick={handleLogout}
          className="flex items-center w-full px-4 py-3 text-sm font-medium text-rose-650 dark:text-rose-405 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-all duration-300 cursor-pointer"
        >
          <LogOut className="w-5 h-5 mr-3.5 text-rose-450 dark:text-rose-405" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Permanent) */}
      <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (Toggled by Hamburger menu) */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 md:hidden"
            />
            {/* Drawer Panel */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", bounce: 0.1, duration: 0.4 }}
              className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white dark:bg-slate-950 z-40 md:hidden shadow-2xl h-full"
            >
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
