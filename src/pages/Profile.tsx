import React, { useState, useEffect } from "react";
import axios from "axios";
import { UserCircle, Mail, Calendar, Key, User as UserIcon, CheckSquare, Sparkles, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useAuth } from "../context/AuthContext.js";
import toast from "react-hot-toast";

interface UserProfileStats {
  total: number;
  completed: number;
}

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [stats, setStats] = useState<UserProfileStats>({ total: 0, completed: 0 });

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }

    // Load simple user task counts for profile cards
    const loadStats = async () => {
      try {
        const statsRes = await axios.get("/api/tasks/stats");
        setStats({
          total: statsRes.data.total,
          completed: statsRes.data.completed
        });
      } catch (err) {
        console.error("Error loading profile stats:", err);
      }
    };
    loadStats();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Name and email are required.");
      return;
    }

    try {
      setSubmitting(true);
      await updateProfile(name.trim(), email.trim());
      toast.success("Profile updated successfully!", { icon: "👤" });
    } catch (error: any) {
      toast.error(error.message || "Failed to update profile.");
    } finally {
      setSubmitting(false);
    }
  };

  const getJoinedYear = () => {
    if (!user?.createdAt) return "2026";
    return new Date(user.createdAt).toLocaleDateString(undefined, {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-4xl animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-905 dark:text-white">Profile Settings</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Customize your workspace profile details and review account indicators.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Card Banner */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="md:col-span-1 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805/85 shadow-3xs flex flex-col items-center justify-center text-center relative overflow-hidden"
        >
          {/* Subtle graphic flare */}
          <div className="absolute top-0 right-0 p-4 opacity-15">
            <Sparkles className="w-14 h-14 text-indigo-600 dark:text-indigo-455 animate-pulse" />
          </div>

          <div className="w-20 h-20 rounded-2xl bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-750 dark:text-indigo-400 select-none border border-indigo-100 dark:border-indigo-900/40 shadow-xs text-2xl font-bold font-sans">
            {user ? user.name.slice(0, 2).toUpperCase() : "US"}
          </div>

          <h3 className="mt-4 text-base font-bold text-slate-850 dark:text-slate-105 tracking-tight truncate max-w-full">
            {user?.name}
          </h3>
          <p className="text-xs text-slate-455 mt-1 truncate max-w-full">
            {user?.email}
          </p>

          <div className="mt-6 w-full pt-6 border-t border-slate-100 dark:border-slate-805/50 space-y-3.5 text-left text-xs font-semibold text-slate-650 dark:text-slate-400">
            <div className="flex items-center justify-between">
              <span className="flex items-center text-slate-400 dark:text-slate-500 font-medium">
                <Calendar className="w-4 h-4 mr-1.5" />
                Joined
              </span>
              <span>{getJoinedYear()}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center text-slate-400 dark:text-slate-500 font-medium">
                <CheckSquare className="w-4 h-4 mr-1.5" />
                Total Tasks
              </span>
              <span className="text-slate-900 dark:text-white font-extrabold">{stats.total}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center text-slate-400 dark:text-slate-500 font-medium">
                <CheckSquare className="w-4 h-4 mr-1.5 text-emerald-505" />
                Completed
              </span>
              <span className="text-emerald-700 dark:text-emerald-400 font-extrabold">{stats.completed}</span>
            </div>
          </div>
        </motion.div>

        {/* Profile Editing Form */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="md:col-span-2 p-6 md:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805/85 shadow-3xs"
        >
          <div className="flex items-center space-x-2.5 mb-6">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950 rounded-xl text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30">
              <UserIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-50 tracking-tight">Account Details</h3>
              <p className="text-xs text-slate-450 dark:text-slate-400">Update your account credentials and personal name identifiers.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center">
                <UserIcon className="w-3.5 h-3.5 mr-1 text-slate-400" />
                Full Name
              </label>
              <input
                type="text"
                required
                placeholder="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-transparent px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden transition-all duration-150"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1.5 flex items-center">
                <Mail className="w-3.5 h-3.5 mr-1 text-slate-400" />
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-transparent px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden transition-all duration-150"
              />
            </div>

            {/* Account Role & Scope Indicator */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-805 text-slate-600 dark:text-slate-400 text-xs font-medium leading-relaxed">
              <span className="font-bold text-slate-800 dark:text-slate-205 block mb-1">Authorization Scope: Owner</span>
              Every task object is coupled automatically to your ID. Only your active logins can read, write, select, or destroy your workspace task collections.
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end pt-4 border-t border-slate-105 dark:border-slate-800/80">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center px-5 py-2.5 rounded-xl bg-indigo-600 dark:bg-indigo-550 hover:bg-indigo-700 dark:hover:bg-indigo-600 text-white text-sm font-semibold shadow-lg shadow-indigo-100 dark:shadow-none transition-colors cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin animate-pulse" />
                    Saving Changes...
                  </>
                ) : (
                  "Save Changes"
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
