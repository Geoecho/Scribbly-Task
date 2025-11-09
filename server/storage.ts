import { 
  type User, 
  type InsertUser,
  type Scribble,
  type InsertScribble,
  type UpdateScribble,
  type Task,
  type InsertTask,
  type UpdateTask,
  type SuggestedTask,
  type InsertSuggestedTask,
  type UpdateSuggestedTask,
  type ScribbleWithSuggestions,
  type ChatSession,
  type InsertChatSession,
  type ChatMessage,
  type InsertChatMessage,
  type ChatSessionWithMessages,
  users,
  scribbles,
  tasks,
  suggestedTasks,
  chatSessions,
  chatMessages,
} from "@shared/schema";
import { drizzle } from "drizzle-orm/neon-serverless";
import { eq, desc } from "drizzle-orm";
import ws from "ws";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

const connectionString = process.env.DATABASE_URL;

const db = connectionString ? drizzle({
  connection: connectionString,
  ws: ws,
}) : null;

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getScribbles(): Promise<ScribbleWithSuggestions[]>;
  getScribble(id: string): Promise<Scribble | undefined>;
  createScribble(scribble: InsertScribble): Promise<Scribble>;
  updateScribble(id: string, scribble: UpdateScribble): Promise<Scribble | undefined>;
  deleteScribble(id: string): Promise<boolean>;
  
  getTasks(): Promise<Task[]>;
  getTask(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: UpdateTask): Promise<Task | undefined>;
  deleteTask(id: string): Promise<boolean>;
  
  getSuggestedTasks(scribbleId: string): Promise<SuggestedTask[]>;
  createSuggestedTask(task: InsertSuggestedTask): Promise<SuggestedTask>;
  updateSuggestedTask(id: string, task: UpdateSuggestedTask): Promise<SuggestedTask | undefined>;
  deleteSuggestedTask(id: string): Promise<boolean>;
  
  getChatSessions(): Promise<ChatSession[]>;
  getChatSession(id: string): Promise<ChatSessionWithMessages | undefined>;
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  updateChatSession(id: string, title: string): Promise<ChatSession | undefined>;
  deleteChatSession(id: string): Promise<boolean>;
  
  getChatMessages(sessionId: string): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private scribbles: Map<string, Scribble> = new Map();
  private tasks: Map<string, Task> = new Map();
  private suggestedTasks: Map<string, SuggestedTask> = new Map();
  private chatSessions: Map<string, ChatSession> = new Map();
  private chatMessages: Map<string, ChatMessage> = new Map();

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.username === username);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user: User = {
      id: generateId(),
      ...insertUser,
      emailVerified: false,
      createdAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  async getScribbles(): Promise<ScribbleWithSuggestions[]> {
    const allScribbles = Array.from(this.scribbles.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    return allScribbles.map(scribble => ({
      ...scribble,
      suggestedTasks: Array.from(this.suggestedTasks.values())
        .filter(st => st.scribbleId === scribble.id),
    }));
  }

  async getScribble(id: string): Promise<Scribble | undefined> {
    return this.scribbles.get(id);
  }

  async createScribble(insertScribble: InsertScribble): Promise<Scribble> {
    const scribble: Scribble = {
      id: generateId(),
      ...insertScribble,
      aiSummary: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.scribbles.set(scribble.id, scribble);
    return scribble;
  }

  async updateScribble(id: string, updateScribble: UpdateScribble): Promise<Scribble | undefined> {
    const scribble = this.scribbles.get(id);
    if (!scribble) return undefined;
    
    const updated = {
      ...scribble,
      ...updateScribble,
      updatedAt: new Date(),
    };
    this.scribbles.set(id, updated);
    return updated;
  }

  async deleteScribble(id: string): Promise<boolean> {
    const deleted = this.scribbles.delete(id);
    // Delete associated suggested tasks
    Array.from(this.suggestedTasks.entries())
      .filter(([_, st]) => st.scribbleId === id)
      .forEach(([stId]) => this.suggestedTasks.delete(stId));
    return deleted;
  }

  async getTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getTask(id: string): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const task: Task = {
      id: generateId(),
      title: insertTask.title,
      description: insertTask.description ?? null,
      completed: false,
      priority: insertTask.priority ?? "normal",
      dueDate: insertTask.dueDate ?? null,
      dueTime: insertTask.dueTime ?? null,
      location: insertTask.location ?? null,
      repeat: insertTask.repeat ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.tasks.set(task.id, task);
    return task;
  }

  async updateTask(id: string, updateTask: UpdateTask): Promise<Task | undefined> {
    const task = this.tasks.get(id);
    if (!task) return undefined;
    
    const updated = {
      ...task,
      ...updateTask,
      updatedAt: new Date(),
    };
    this.tasks.set(id, updated);
    return updated;
  }

  async deleteTask(id: string): Promise<boolean> {
    return this.tasks.delete(id);
  }

  async getSuggestedTasks(scribbleId: string): Promise<SuggestedTask[]> {
    return Array.from(this.suggestedTasks.values())
      .filter(st => st.scribbleId === scribbleId);
  }

  async createSuggestedTask(insertTask: InsertSuggestedTask): Promise<SuggestedTask> {
    const task: SuggestedTask = {
      id: generateId(),
      accepted: false,
      ...insertTask,
      createdAt: new Date(),
    };
    this.suggestedTasks.set(task.id, task);
    return task;
  }

  async updateSuggestedTask(id: string, updateTask: UpdateSuggestedTask): Promise<SuggestedTask | undefined> {
    const task = this.suggestedTasks.get(id);
    if (!task) return undefined;
    
    const updated = { ...task, ...updateTask };
    this.suggestedTasks.set(id, updated);
    return updated;
  }

  async deleteSuggestedTask(id: string): Promise<boolean> {
    return this.suggestedTasks.delete(id);
  }

  async getChatSessions(): Promise<ChatSession[]> {
    return Array.from(this.chatSessions.values())
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async getChatSession(id: string): Promise<ChatSessionWithMessages | undefined> {
    const session = this.chatSessions.get(id);
    if (!session) return undefined;
    
    const messages = Array.from(this.chatMessages.values())
      .filter(m => m.sessionId === id)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    
    return { ...session, messages };
  }

  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const session: ChatSession = {
      id: generateId(),
      ...insertSession,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.chatSessions.set(session.id, session);
    return session;
  }

  async updateChatSession(id: string, title: string): Promise<ChatSession | undefined> {
    const session = this.chatSessions.get(id);
    if (!session) return undefined;
    
    const updated = {
      ...session,
      title,
      updatedAt: new Date(),
    };
    this.chatSessions.set(id, updated);
    return updated;
  }

  async deleteChatSession(id: string): Promise<boolean> {
    const deleted = this.chatSessions.delete(id);
    // Delete associated messages
    Array.from(this.chatMessages.entries())
      .filter(([_, m]) => m.sessionId === id)
      .forEach(([mId]) => this.chatMessages.delete(mId));
    return deleted;
  }

  async getChatMessages(sessionId: string): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(m => m.sessionId === sessionId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const message: ChatMessage = {
      id: generateId(),
      taskCreated: false,
      ...insertMessage,
      createdAt: new Date(),
    };
    this.chatMessages.set(message.id, message);
    return message;
  }
}

export class DBStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    if (!db) throw new Error("Database not configured");
    const [user] = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    if (!db) throw new Error("Database not configured");
    const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    if (!db) throw new Error("Database not configured");
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    if (!db) throw new Error("Database not configured");
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getScribbles(): Promise<ScribbleWithSuggestions[]> {
    if (!db) throw new Error("Database not configured");
    const allScribbles = await db.select().from(scribbles).orderBy(desc(scribbles.createdAt));
    const result = await Promise.all(
      allScribbles.map(async (scribble) => {
        const suggestions = await db.select().from(suggestedTasks).where(eq(suggestedTasks.scribbleId, scribble.id));
        return { ...scribble, suggestedTasks: suggestions };
      })
    );
    return result;
  }

  async getScribble(id: string): Promise<Scribble | undefined> {
    if (!db) throw new Error("Database not configured");
    const [scribble] = await db.select().from(scribbles).where(eq(scribbles.id, id)).limit(1);
    return scribble;
  }

  async createScribble(insertScribble: InsertScribble): Promise<Scribble> {
    if (!db) throw new Error("Database not configured");
    const [scribble] = await db.insert(scribbles).values(insertScribble).returning();
    return scribble;
  }

  async updateScribble(id: string, updateScribble: UpdateScribble): Promise<Scribble | undefined> {
    if (!db) throw new Error("Database not configured");
    const [scribble] = await db
      .update(scribbles)
      .set({ ...updateScribble, updatedAt: new Date() })
      .where(eq(scribbles.id, id))
      .returning();
    return scribble;
  }

  async deleteScribble(id: string): Promise<boolean> {
    if (!db) throw new Error("Database not configured");
    const result = await db.delete(scribbles).where(eq(scribbles.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  async getTasks(): Promise<Task[]> {
    if (!db) throw new Error("Database not configured");
    return db.select().from(tasks).orderBy(desc(tasks.createdAt));
  }

  async getTask(id: string): Promise<Task | undefined> {
    if (!db) throw new Error("Database not configured");
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
    return task;
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    if (!db) throw new Error("Database not configured");
    const [task] = await db.insert(tasks).values(insertTask).returning();
    return task;
  }

  async updateTask(id: string, updateTask: UpdateTask): Promise<Task | undefined> {
    if (!db) throw new Error("Database not configured");
    const [task] = await db
      .update(tasks)
      .set({ ...updateTask, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    return task;
  }

  async deleteTask(id: string): Promise<boolean> {
    if (!db) throw new Error("Database not configured");
    const result = await db.delete(tasks).where(eq(tasks.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  async getSuggestedTasks(scribbleId: string): Promise<SuggestedTask[]> {
    if (!db) throw new Error("Database not configured");
    return db.select().from(suggestedTasks).where(eq(suggestedTasks.scribbleId, scribbleId));
  }

  async createSuggestedTask(insertTask: InsertSuggestedTask): Promise<SuggestedTask> {
    if (!db) throw new Error("Database not configured");
    const [task] = await db.insert(suggestedTasks).values(insertTask).returning();
    return task;
  }

  async updateSuggestedTask(id: string, updateTask: UpdateSuggestedTask): Promise<SuggestedTask | undefined> {
    if (!db) throw new Error("Database not configured");
    const [task] = await db
      .update(suggestedTasks)
      .set(updateTask)
      .where(eq(suggestedTasks.id, id))
      .returning();
    return task;
  }

  async deleteSuggestedTask(id: string): Promise<boolean> {
    if (!db) throw new Error("Database not configured");
    const result = await db.delete(suggestedTasks).where(eq(suggestedTasks.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }
  
  async getChatSessions(): Promise<ChatSession[]> {
    if (!db) throw new Error("Database not configured");
    return db.select().from(chatSessions).orderBy(desc(chatSessions.updatedAt));
  }
  
  async getChatSession(id: string): Promise<ChatSessionWithMessages | undefined> {
    if (!db) throw new Error("Database not configured");
    const [session] = await db.select().from(chatSessions).where(eq(chatSessions.id, id)).limit(1);
    if (!session) return undefined;
    
    const messages = await db.select().from(chatMessages).where(eq(chatMessages.sessionId, id)).orderBy(chatMessages.createdAt);
    return { ...session, messages };
  }
  
  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    if (!db) throw new Error("Database not configured");
    const [session] = await db.insert(chatSessions).values(insertSession).returning();
    return session;
  }
  
  async updateChatSession(id: string, title: string): Promise<ChatSession | undefined> {
    if (!db) throw new Error("Database not configured");
    const [session] = await db
      .update(chatSessions)
      .set({ title, updatedAt: new Date() })
      .where(eq(chatSessions.id, id))
      .returning();
    return session;
  }
  
  async deleteChatSession(id: string): Promise<boolean> {
    if (!db) throw new Error("Database not configured");
    const result = await db.delete(chatSessions).where(eq(chatSessions.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }
  
  async getChatMessages(sessionId: string): Promise<ChatMessage[]> {
    if (!db) throw new Error("Database not configured");
    return db.select().from(chatMessages).where(eq(chatMessages.sessionId, sessionId)).orderBy(chatMessages.createdAt);
  }
  
  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    if (!db) throw new Error("Database not configured");
    const [message] = await db.insert(chatMessages).values(insertMessage).returning();
    return message;
  }
}

// Auto-select storage based on environment
export const storage: IStorage = connectionString ? new DBStorage() : new MemStorage();

if (!connectionString) {
  console.log("📦 Using in-memory storage (no database configured)");
} else {
  console.log("🗄️  Using PostgreSQL database storage");
}
