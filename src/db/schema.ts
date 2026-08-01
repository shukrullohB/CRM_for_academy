import {
  boolean, integer, pgTable, real, serial, text, timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("student"),
  phone: text("phone"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  token: text("token").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const students = pgTable("students", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  grade: text("grade").notNull(),
  gender: text("gender").notNull().default("M"),
  gpa: real("gpa").notNull().default(4.0),
  attendance: integer("attendance").notNull().default(95),
  risk: integer("risk").notNull().default(10),
  riskReasons: text("risk_reasons").notNull().default("[]"),
  balance: integer("balance").notNull().default(0),
  guardian: text("guardian").notNull().default("—"),
  guardianPhone: text("guardian_phone").notNull().default("—"),
  blood: text("blood").notNull().default("O+"),
  allergy: text("allergy").notNull().default("None"),
  behavior: text("behavior").notNull().default("Good"),
  joined: text("joined").notNull().default("Sep 2024"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const teachers = pgTable("teachers", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  classesText: text("classes_text").notNull().default(""),
  phone: text("phone").notNull().default("—"),
  email: text("email").notNull().unique(),
  rating: real("rating").notNull().default(4.5),
  load: integer("load").notNull().default(20),
  salary: integer("salary").notNull().default(7000000),
  status: text("status").notNull().default("On campus"),
  joined: text("joined").notNull().default("Aug 2024"),
});

export const classes = pgTable("classes", {
  id: text("id").primaryKey(),
  grade: integer("grade").notNull(),
  section: text("section").notNull(),
  room: text("room").notNull(),
  teacher: text("teacher").notNull(),
  count: integer("count").notNull().default(0),
  capacity: integer("capacity").notNull().default(28),
  avg: real("avg").notNull().default(4.0),
  attendance: integer("attendance").notNull().default(95),
});

export const homeworks = pgTable("homeworks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  subject: text("subject").notNull(),
  klass: text("klass").notNull(),
  due: text("due").notNull().default("—"),
  dueIn: text("due_in").notNull().default("—"),
  submitted: integer("submitted").notNull().default(0),
  total: integer("total").notNull().default(0),
  status: text("status").notNull().default("open"),
  teacher: text("teacher").notNull(),
  ai: boolean("ai").notNull().default(false),
  attachments: integer("attachments").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const homeworkFiles = pgTable("homework_files", {
  id: serial("id").primaryKey(),
  homeworkId: integer("homework_id").notNull().references(() => homeworks.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  size: integer("size").notNull().default(0),
  data: text("data").notNull(),
  uploadedBy: text("uploaded_by").notNull().default("—"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const payments = pgTable("payments", {
  id: text("id").primaryKey(),
  student: text("student").notNull(),
  klass: text("klass").notNull(),
  item: text("item").notNull(),
  amount: integer("amount").notNull(),
  method: text("method").notNull().default("Cash"),
  status: text("status").notNull().default("pending"),
  date: text("date").notNull().default("—"),
  invoice: text("invoice").notNull(),
});
