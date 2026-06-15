import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { Mail, Lock, ArrowRight, Sparkles, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import toast from "react-hot-toast";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);
      await login(email, password);
      toast.success("Successfully logged in!", { icon: "👋" });
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors duration-200">
      {/* Container holding card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805 shadow-2xl rounded-2xl p-6 md:p-8 relative"
      >
        {/* Brand */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white flex items-center justify-center shadow-lg shadow-indigo-100 dark:shadow-none mb-3">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome back to <span className="bg-gradient-to-r from-indigo-600 to-violet-550 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-405">TaskCraft</span>
          </h2>
          <p className="text-slate-450 dark:text-slate-450 text-xs mt-1.5 font-medium">
            Let's organize and craft your day beautifully
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center">
              <Mail className="w-3.5 h-3.5 mr-1 text-slate-400" />
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="e.g. you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-transparent px-4 py-2.8 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden transition-all duration-150"
            />
          </div>

          {/* Password */}
          <div>
            <div className="flex justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wider flex items-center">
                <Lock className="w-3.5 h-3.5 mr-1 text-slate-400" />
                Password
              </label>
            </div>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-transparent px-4 py-2.8 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden transition-all duration-150"
            />
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-indigo-600 dark:bg-indigo-550 hover:bg-indigo-700 dark:hover:bg-indigo-600 text-white rounded-xl font-semibold text-sm shadow-xl shadow-indigo-150 dark:shadow-none flex items-center justify-center transition-all duration-200 cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <>
                Sign in
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </button>
        </form>

        {/* Link back */}
        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800/80 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
          First time here?{" "}
          <Link
            to="/register"
            className="text-indigo-655 dark:text-indigo-405 font-semibold hover:underline"
          >
            Create an account
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
