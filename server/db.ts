import fs from "fs";
import path from "path";

// Define the DB path
const DB_PATH = path.resolve("./data/db.json");

interface DBUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface DBTask {
  id: string;
  userId: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Pending' | 'In Progress' | 'Completed';
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

interface DBStructure {
  users: DBUser[];
  tasks: DBTask[];
}

const defaultDB: DBStructure = {
  users: [],
  tasks: []
};

// Ensure directories and database file exist
function initializeDB() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDB, null, 2), "utf-8");
  }
}

// Read database file
function readDB(): DBStructure {
  try {
    initializeDB();
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Error reading database:", error);
    return defaultDB;
  }
}

// Write database file
function writeDB(data: DBStructure) {
  try {
    initializeDB();
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing database:", error);
  }
}

function generateId(): string {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

export const db = {
  users: {
    findMany: (): DBUser[] => {
      return readDB().users;
    },
    findById: (id: string): DBUser | undefined => {
      return readDB().users.find(u => u.id === id);
    },
    findByEmail: (email: string): DBUser | undefined => {
      const emailLower = email.toLowerCase().trim();
      return readDB().users.find(u => u.email.toLowerCase().trim() === emailLower);
    },
    create: (user: Omit<DBUser, "id" | "createdAt">): DBUser => {
      const current = readDB();
      const newUser: DBUser = {
        ...user,
        id: generateId(),
        createdAt: new Date().toISOString()
      };
      current.users.push(newUser);
      writeDB(current);
      return newUser;
    },
    update: (id: string, updates: Partial<Omit<DBUser, "id" | "createdAt" | "passwordHash">>): DBUser | undefined => {
      const current = readDB();
      const userIndex = current.users.findIndex(u => u.id === id);
      if (userIndex === -1) return undefined;

      current.users[userIndex] = {
        ...current.users[userIndex],
        ...updates
      };
      writeDB(current);
      return current.users[userIndex];
    }
  },

  tasks: {
    findMany: (): DBTask[] => {
      return readDB().tasks;
    },
    findByUserId: (userId: string): DBTask[] => {
      return readDB().tasks.filter(t => t.userId === userId);
    },
    findById: (id: string): DBTask | undefined => {
      return readDB().tasks.find(t => t.id === id);
    },
    create: (task: Omit<DBTask, "id" | "createdAt" | "updatedAt">): DBTask => {
      const current = readDB();
      const now = new Date().toISOString();
      const newTask: DBTask = {
        ...task,
        id: generateId(),
        createdAt: now,
        updatedAt: now
      };
      current.tasks.push(newTask);
      writeDB(current);
      return newTask;
    },
    update: (id: string, updates: Partial<Omit<DBTask, "id" | "userId" | "createdAt" | "updatedAt">>): DBTask | undefined => {
      const current = readDB();
      const taskIndex = current.tasks.findIndex(t => t.id === id);
      if (taskIndex === -1) return undefined;

      current.tasks[taskIndex] = {
        ...current.tasks[taskIndex],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      writeDB(current);
      return current.tasks[taskIndex];
    },
    delete: (id: string): boolean => {
      const current = readDB();
      const initialLength = current.tasks.length;
      current.tasks = current.tasks.filter(t => t.id !== id);
      if (current.tasks.length === initialLength) return false;
      writeDB(current);
      return true;
    }
  }
};
