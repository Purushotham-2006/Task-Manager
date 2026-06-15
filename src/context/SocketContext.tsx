import React, { createContext, useContext, useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "./AuthContext.js";
import toast from "react-hot-toast";

interface SocketContextType {
  socket: Socket | null;
}

const SocketContext = createContext<SocketContextType>({ socket: null });

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.emit("leave", user);
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    // Connect to same hosting origin
    const socket = io(window.location.origin, {
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Socket connected, joining room:", user.id);
      socket.emit("join", user.id);
    });

    // Real-time task syncing and toasts
    socket.on("task:created", (task) => {
      toast.success(`Task created: "${task.title}"`, {
        icon: "✨",
        style: {
          borderRadius: "10px",
          background: "#1e293b",
          color: "#fff",
        },
      });
      window.dispatchEvent(new CustomEvent("socket-task-update", { 
        detail: { event: "created", task } 
      }));
    });

    socket.on("task:updated", (task) => {
      toast.success(`Task updated: "${task.title}"`, {
        icon: "🔄",
        style: {
          borderRadius: "10px",
          background: "#1e293b",
          color: "#fff",
        },
      });
      window.dispatchEvent(new CustomEvent("socket-task-update", { 
        detail: { event: "updated", task } 
      }));
    });

    socket.on("task:deleted", (payload) => {
      toast.error("A task was deleted", {
        icon: "🗑️",
        style: {
          borderRadius: "10px",
          background: "#1e293b",
          color: "#fff",
        },
      });
      window.dispatchEvent(new CustomEvent("socket-task-update", { 
        detail: { event: "deleted", taskId: payload.id } 
      }));
    });

    return () => {
      console.log("Disconnecting socket on unmount or user change");
      socket.emit("leave", user.id);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
