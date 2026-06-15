import React, { useState } from "react";
import { HashRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.js";
import { SocketProvider } from "./context/SocketContext.js";
import { Toaster } from "react-hot-toast";
import { Sparkles, Loader2 } from "lucide-react";

import Login from "./pages/Login.js";
import Register from "./pages/Register.js";
import Dashboard from "./pages/Dashboard.js";
import Tasks from "./pages/Tasks.js";
import Profile from "./pages/Profile.js";

import Sidebar from "./components/Sidebar.js";
import Navbar from "./components/Navbar.js";

// Protected Layout Guard Component
function AppLayout() {
  const { user, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Gorgeous initial authenticating page splash loader
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center transition-colors duration-200">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 text-white flex items-center justify-center shadow-2xl animate-bounce">
            <Sparkles className="w-7 h-7" />
          </div>
          <div className="flex items-center space-x-2 text-slate-500 text-sm font-semibold tracking-tight animate-pulse select-none">
            <Loader2 className="w-4.5 h-4.5 animate-spin" />
            <span>Restoring secure sync...</span>
          </div>
        </div>
      </div>
    );
  }

  // Redirect to login if user session is absent
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <RouterWrapper>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-200 font-sans">
        {/* Navigation Sidebar Drawer & Desktop Permanent panel */}
        <Sidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

        {/* Core application body wrapper */}
        <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
          {/* Top layout Navbar */}
          <Navbar onMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)} />

          {/* Main content slot */}
          <main className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </RouterWrapper>
  );
}

// Helper wrapper to conditionally apply SocketProvider once auth is resolved
function RouterWrapper({ children }: { children: React.ReactNode }) {
  return (
    <SocketProvider>
      {children}
    </SocketProvider>
  );
}

// Root router container
export default function App() {
  return (
    <AuthProvider>
      <Router>
        {/* Animated Popups/Toasts */}
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              borderRadius: '12px',
              fontSize: '13px',
              fontWeight: 500
            }
          }}
        />
        
        <Routes>
          {/* Public Login/Signup endpoints */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Core Auth Guarded layouts */}
          <Route path="/*" element={<AppLayout />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
