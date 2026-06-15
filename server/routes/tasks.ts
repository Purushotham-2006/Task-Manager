import { Router, Response } from "express";
import { db } from "../db.js";
import { authMiddleware, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// Helper to broadcast socket events safely inside user's private room
function broadcastToUser(req: AuthenticatedRequest, eventName: string, payload: any) {
  const io = req.app.get("socketio");
  const userId = req.user?.id;
  if (io && userId) {
    io.to(userId).emit(eventName, payload);
  }
}

// GET /api/tasks (supports search, filter, sort, pagination)
router.get("/", authMiddleware as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized task query" });
      return;
    }

    // 1. Get all tasks for this user
    let userTasks = db.tasks.findByUserId(userId);

    // 2. Search
    const { search, status, priority, sortBy, page = "1", limit = "10" } = req.query;

    if (search && typeof search === "string") {
      const q = search.toLowerCase().trim();
      userTasks = userTasks.filter(t => 
        t.title.toLowerCase().includes(q) || 
        t.description.toLowerCase().includes(q)
      );
    }

    // 3. Status filter
    if (status && typeof status === "string" && status !== "All") {
      userTasks = userTasks.filter(t => t.status === status);
    }

    // 4. Priority filter
    if (priority && typeof priority === "string" && priority !== "All") {
      userTasks = userTasks.filter(t => t.priority === priority);
    }

    // 5. Sorting
    if (sortBy && typeof sortBy === "string") {
      switch (sortBy) {
        case "createdAt_desc": // Newest first
          userTasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          break;
        case "createdAt_asc": // Oldest first
          userTasks.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
          break;
        case "dueDate_asc": // Due date soonest first
          userTasks.sort((a, b) => {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
          });
          break;
        case "dueDate_desc": // Due date latest first
          userTasks.sort((a, b) => {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime();
          });
          break;
        case "priority_desc": { // High -> Medium -> Low
          const map = { High: 3, Medium: 2, Low: 1 };
          userTasks.sort((a, b) => map[b.priority] - map[a.priority]);
          break;
        }
        case "priority_asc": { // Low -> Medium -> High
          const map = { High: 3, Medium: 2, Low: 1 };
          userTasks.sort((a, b) => map[a.priority] - map[b.priority]);
          break;
        }
        default:
          userTasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }
    } else {
      // Default: Newest first
      userTasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    // 6. Pagination
    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 10;
    const totalCount = userTasks.length;
    const totalPages = Math.ceil(totalCount / limitNum);

    const startIndex = (pageNum - 1) * limitNum;
    const paginatedTasks = userTasks.slice(startIndex, startIndex + limitNum);

    res.json({
      tasks: paginatedTasks,
      pagination: {
        total: totalCount,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(totalPages, 1)
      }
    });
  } catch (error) {
    console.error("Error retrieving tasks:", error);
    res.status(500).json({ message: "Internal server error retrieving tasks" });
  }
});

// GET /api/tasks/stats (For aggregate stats in dashboard)
router.get("/stats", authMiddleware as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized statistics lookup" });
      return;
    }

    const userTasks = db.tasks.findByUserId(userId);
    const stats = {
      total: userTasks.length,
      pending: userTasks.filter(t => t.status === "Pending").length,
      inProgress: userTasks.filter(t => t.status === "In Progress").length,
      completed: userTasks.filter(t => t.status === "Completed").length,
    };

    res.json(stats);
  } catch (error) {
    console.error("Error calculating statistics:", error);
    res.status(500).json({ message: "Error calculating task stats" });
  }
});

// GET /api/tasks/:id
router.get("/:id", authMiddleware as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const taskId = req.params.id;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized task fetch" });
      return;
    }

    const task = db.tasks.findById(taskId);
    if (!task) {
      res.status(404).json({ message: "Task not found" });
      return;
    }

    // Validate ownership
    if (task.userId !== userId) {
      res.status(403).json({ message: "Forbidden: You do not own this task" });
      return;
    }

    res.json(task);
  } catch (error) {
    console.error("Error fetching single task:", error);
    res.status(500).json({ message: "Internal server error fetching task" });
  }
});

// POST /api/tasks
router.post("/", authMiddleware as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { title, description, priority, status, dueDate } = req.body;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized task creation" });
      return;
    }

    if (!title || !priority || !status) {
      res.status(400).json({ message: "Title, priority, and status are required fields" });
      return;
    }

    const newTask = db.tasks.create({
      userId,
      title: title.trim(),
      description: (description || "").trim(),
      priority,
      status,
      dueDate: dueDate || new Date().toISOString()
    });

    // Sync other sessions in real time
    broadcastToUser(req, "task:created", newTask);

    res.status(201).json(newTask);
  } catch (error) {
    console.error("Error creating task:", error);
    res.status(500).json({ message: "Internal server error creating task" });
  }
});

// PUT /api/tasks/:id
router.put("/:id", authMiddleware as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const taskId = req.params.id;
    const { title, description, priority, status, dueDate } = req.body;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized task modification" });
      return;
    }

    const existingTask = db.tasks.findById(taskId);
    if (!existingTask) {
      res.status(404).json({ message: "Task not found" });
      return;
    }

    // Validate ownership
    if (existingTask.userId !== userId) {
      res.status(403).json({ message: "Forbidden: You do not own this task" });
      return;
    }

    const updatedTask = db.tasks.update(taskId, {
      title: title !== undefined ? title.trim() : existingTask.title,
      description: description !== undefined ? description.trim() : existingTask.description,
      priority: priority !== undefined ? priority : existingTask.priority,
      status: status !== undefined ? status : existingTask.status,
      dueDate: dueDate !== undefined ? dueDate : existingTask.dueDate
    });

    if (updatedTask) {
      broadcastToUser(req, "task:updated", updatedTask);
    }

    res.json(updatedTask);
  } catch (error) {
    console.error("Error updating task:", error);
    res.status(500).json({ message: "Internal server error updating task" });
  }
});

// PATCH /api/tasks/:id/status
router.patch("/:id/status", authMiddleware as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const taskId = req.params.id;
    const { status } = req.body;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized status modification" });
      return;
    }

    if (!status) {
      res.status(400).json({ message: "Status is required" });
      return;
    }

    const existingTask = db.tasks.findById(taskId);
    if (!existingTask) {
      res.status(404).json({ message: "Task not found" });
      return;
    }

    // Validate ownership
    if (existingTask.userId !== userId) {
      res.status(403).json({ message: "Forbidden: You do not own this task" });
      return;
    }

    const updatedTask = db.tasks.update(taskId, { status });

    if (updatedTask) {
      broadcastToUser(req, "task:updated", updatedTask);
    }

    res.json(updatedTask);
  } catch (error) {
    console.error("Error patching task status:", error);
    res.status(500).json({ message: "Internal server error modifying task status" });
  }
});

// DELETE /api/tasks/:id
router.delete("/:id", authMiddleware as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const taskId = req.params.id;

    if (!userId) {
      res.status(401).json({ message: "Unauthorized task deletion" });
      return;
    }

    const existingTask = db.tasks.findById(taskId);
    if (!existingTask) {
      res.status(404).json({ message: "Task not found" });
      return;
    }

    // Validate ownership
    if (existingTask.userId !== userId) {
      res.status(403).json({ message: "Forbidden: You do not own this task" });
      return;
    }

    const deleted = db.tasks.delete(taskId);
    if (deleted) {
      broadcastToUser(req, "task:deleted", { id: taskId });
      res.json({ message: "Task deleted successfully", id: taskId });
    } else {
      res.status(400).json({ message: "Unable to delete task" });
    }
  } catch (error) {
    console.error("Error deleting task:", error);
    res.status(500).json({ message: "Internal server error deleting task" });
  }
});

// POST /api/tasks/seed (Generates high quality demo tasks representing diverse variables)
router.post("/seed", authMiddleware as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized sample data initialization" });
      return;
    }

    const now = new Date();
    const getRelativeDateString = (daysOffset: number, hourSetting: number = 12) => {
      const d = new Date(now);
      d.setDate(d.getDate() + daysOffset);
      d.setHours(hourSetting, 0, 0, 0);
      return d.toISOString();
    };

    const sampleTasks = [
      {
        title: "📝 Finalize CS-301 Midterm Lab Report",
        description: "Document thread scheduling algorithms, process synchronization graphs, memory block allocations, and measure runtime performance overhead on a local virtual machine. Prepare final PDF exports.",
        priority: "High" as const,
        status: "In Progress" as const,
        dueDate: getRelativeDateString(1)
      },
      {
        title: "🧪 Biotechnology Lab Splicing Preparation",
        description: "Review lab manual procedures on CRISPR gene sequence splicing, sterilizing equipment protocols, and complete online pre-lab questionnaires describing biological vector targets.",
        priority: "High" as const,
        status: "Pending" as const,
        dueDate: getRelativeDateString(0, 18)
      },
      {
        title: "📚 Calculus III Homework: Double Integrals",
        description: "Solve problem set 4 focused on polar coordinate conversions, volume projections under 3D surfaces, and density center of mass integrals. Compare steps with peer study group.",
        priority: "Medium" as const,
        status: "Completed" as const,
        dueDate: getRelativeDateString(-2)
      },
      {
        title: "☕ Java Spring Boot Term Project Setup",
        description: "Configure relational database connectors, initialize user registration modules, implement secure JWT session authentication filters, and test basic CRUD API endpoints.",
        priority: "High" as const,
        status: "Pending" as const,
        dueDate: getRelativeDateString(4)
      },
      {
        title: "🌍 Sociology Ch. 9 Core Reading & Notes",
        description: "Analyze chapters covering global urbanization, migratory patterns, and cultural demographic changes. Highlight 5 key case studies to discuss during the upcoming seminar lecture.",
        priority: "Low" as const,
        status: "Pending" as const,
        dueDate: getRelativeDateString(5)
      },
      {
        title: "💡 Design Thinking Interactive Wireframes",
        description: "Create low-fidelity wireframe screens in Figma mapping out the new campus Shuttle Booking application. Conduct user flow walkthroughs with three resident student testers.",
        priority: "Medium" as const,
        status: "In Progress" as const,
        dueDate: getRelativeDateString(3)
      },
      {
        title: "🎓 Revise Physics Mechanics Flashcards",
        description: "Perform comprehensive study of rotational dynamics, conservation of angular momentum, friction coefficients, and gravitational potential energy models. Re-test challenging quizzes.",
        priority: "Medium" as const,
        status: "Completed" as const,
        dueDate: getRelativeDateString(-1)
      },
      {
        title: "💼 Submit Summer Internship Cover Letter",
        description: "Tailor introductory proposal highlights to the software engineering team, link the deployed full-stack portfolio dashboard, and request academic mentor references.",
        priority: "Medium" as const,
        status: "Completed" as const,
        dueDate: getRelativeDateString(-5)
      }
    ];

    const { overwrite } = req.body;
    
    if (overwrite) {
      const originalUserTasks = db.tasks.findByUserId(userId);
      for (const t of originalUserTasks) {
        db.tasks.delete(t.id);
      }
    }

    const seeded: any[] = [];
    for (const item of sampleTasks) {
      const created = db.tasks.create({
        userId,
        ...item
      });
      seeded.push(created);
    }

    // Broadcast update using socket-io
    const io = req.app.get("socketio");
    if (io) {
      // Broadcast to specific room "userId"
      io.to(userId).emit("task:updated", { seeded: true });
    }

    res.status(201).json({
      message: "Sample data seeded successfully",
      count: seeded.length,
      tasks: seeded
    });
  } catch (error) {
    console.error("Error seeding sample tasks:", error);
    res.status(500).json({ message: "Internal server error seeding tasks" });
  }
});

export default router;
