import { Menu, CalendarDays, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext.js";
import ThemeToggle from "./ThemeToggle.js";

interface NavbarProps {
  onMenuToggle: () => void;
}

export default function Navbar({ onMenuToggle }: NavbarProps) {
  const { user } = useAuth();
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return "Good morning";
    if (hours < 17) return "Good afternoon";
    return "Good evening";
  };

  const getFormattedDate = () => {
    return new Date().toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <header className="sticky top-0 z-10 w-full bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800/60 transition-colors duration-200">
      <div className="flex h-16 items-center justify-between px-6">
        {/* Left Section: Menu Toggle (Mobile) + Greetings */}
        <div className="flex items-center space-x-4">
          <button
            onClick={onMenuToggle}
            className="md:hidden p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-805 cursor-pointer focus:outline-hidden"
            aria-label="Open sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="hidden sm:block">
            {user ? (
              <h1 className="text-base font-semibold text-slate-905 dark:text-white tracking-tight">
                {getGreeting()}, <span className="bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent dark:from-indigo-400 dark:to-indigo-300 font-bold">{user.name}</span>
              </h1>
            ) : (
              <h1 className="text-base font-semibold text-slate-905 dark:text-white tracking-tight">Welcome to TaskCraft</h1>
            )}
          </div>
        </div>

        {/* Right Section: Time + Calendar + ThemeToggle + Profile */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          {/* Day & Date Indicators */}
          <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400 text-xs font-medium border border-slate-200/50 dark:border-slate-800/50 px-2.5 py-1.5 rounded-xl bg-slate-50/50 dark:bg-slate-950/30">
            <CalendarDays className="w-3.5 h-3.5" />
            <span>{getFormattedDate()}</span>
          </div>

          <div className="hidden md:flex items-center space-x-2 text-slate-500 dark:text-slate-400 text-xs font-mono border border-slate-200/50 dark:border-slate-800/50 px-2.5 py-1.5 rounded-xl bg-slate-50/50 dark:bg-slate-950/30">
            <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            <span className="text-slate-650 dark:text-slate-300">{time}</span>
          </div>

          {/* Theme Toggler */}
          <ThemeToggle />

          {/* Mini User Icon/Bubble */}
          {user && (
            <div className="flex items-center space-x-1">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 dark:bg-indigo-550 flex items-center justify-center text-white text-xs font-semibold select-none border border-indigo-500/20 shadow-xs hover:opacity-90 cursor-pointer">
                {user.name.slice(0, 2).toUpperCase()}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
