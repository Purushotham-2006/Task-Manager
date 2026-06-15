import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { Mail, Lock, User, Sparkles, Loader2, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import toast from "react-hot-toast";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    if (!name || !email || !password || !confirmPassword) {
      toast.error("Please fill in all standard fields.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      await register(name, email, password, confirmPassword);
      toast.success("Account created successfully!", { icon: "🎉" });
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  // Modern password strength indicator
  const getPasswordStrength = () => {
    if (!password) return { label: "No input", score: 0, color: "bg-slate-200" };
    let score = 0;
    if (password.length >= 6) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score === 1) return { label: "Weak (needs capital or digits)", score, color: "bg-rose-500" };
    if (score === 2) return { label: "Fair", score, color: "bg-amber-500" };
    if (score === 3) return { label: "Good", score, color: "bg-indigo-505" };
    return { label: "Excellent", score, color: "bg-emerald-500" };
  };

  const strength = getPasswordStrength();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4 transition-colors duration-200">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-805 shadow-2xl rounded-2xl p-6 md:p-8"
      >
        {/* Brand */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white flex items-center justify-center shadow-lg shadow-indigo-100 dark:shadow-none mb-3">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Create your account
          </h2>
          <p className="text-slate-450 dark:text-slate-450 text-xs mt-1.5 font-medium">
            Join TaskCraft and boost your productivity today
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center">
              <User className="w-3.5 h-3.5 mr-1 text-slate-400" />
              Full Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-transparent px-4 py-2.8 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden transition-all duration-150"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center">
              <Mail className="w-3.5 h-3.5 mr-1 text-slate-400" />
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="e.g. john@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-transparent px-4 py-2.8 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden transition-all duration-150"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center">
              <Lock className="w-3.5 h-3.5 mr-1 text-slate-400" />
              Password
            </label>
            <input
              type="password"
              required
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-transparent px-4 py-2.8 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden transition-all"
            />
            {/* Password strength meter */}
            {password && (
              <div className="mt-1.5">
                <div className="flex h-1 w-full gap-1 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className={`h-full ${strength.color} transition-all`} style={{ width: `${(strength.score / 4) * 100}%` }} />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-450 dark:text-slate-400 mt-1">
                  <span>Strength: <span className="font-semibold">{strength.label}</span></span>
                </div>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-550 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center">
              <Lock className="w-3.5 h-3.5 mr-1 text-slate-400" />
              Confirm Password
            </label>
            <input
              type="password"
              required
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-250 dark:border-slate-800 bg-transparent px-4 py-2.8 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 focus:outline-hidden transition-all duration-150"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-indigo-600 dark:bg-indigo-550 hover:bg-indigo-700 dark:hover:bg-indigo-600 text-white rounded-xl font-semibold text-sm shadow-xl shadow-indigo-150 dark:shadow-none flex items-center justify-center transition-all duration-200 cursor-pointer disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
                <>
                  Register
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
          </button>
        </form>

        {/* Link back */}
        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800/80 text-center text-xs font-medium text-slate-500 dark:text-slate-400">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-indigo-655 dark:text-indigo-405 font-semibold hover:underline"
          >
            Sign in
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
