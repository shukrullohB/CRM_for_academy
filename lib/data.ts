import {
  Activity,
  AlarmClock,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  CalendarDays,
  CircleDollarSign,
  ClipboardCheck,
  FileBarChart,
  FileCheck,
  GraduationCap,
  HelpCircle,
  Home,
  Inbox,
  Library,
  MessageCircle,
  Package,
  Settings,
  ShieldCheck,
  Star,
  Users,
  WalletCards
} from "lucide-react";

export const navigationGroups = [
  {
    title: "Overview",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: Home },
      { title: "AI Center", href: "/ai", icon: Bot },
      { title: "Analytics", href: "/analytics", icon: BarChart3 },
      { title: "Reports", href: "/reports", icon: FileBarChart }
    ]
  },
  {
    title: "People",
    items: [
      { title: "Students", href: "/students", icon: Users },
      { title: "Teachers", href: "/teachers", icon: GraduationCap },
      { title: "Parents", href: "/parents", icon: ShieldCheck }
    ]
  },
  {
    title: "Academics",
    items: [
      { title: "Classes", href: "/classes", icon: BookOpen },
      { title: "Subjects", href: "/subjects", icon: Library },
      { title: "Attendance", href: "/attendance", icon: ClipboardCheck },
      { title: "Schedule", href: "/schedule", icon: CalendarDays },
      { title: "Homework", href: "/homework", icon: FileCheck },
      { title: "Assignments", href: "/assignments", icon: Inbox },
      { title: "Grades", href: "/grades", icon: Star },
      { title: "Exams", href: "/exams", icon: AlarmClock }
    ]
  },
  {
    title: "Operations",
    items: [
      { title: "Payments", href: "/payments", icon: WalletCards },
      { title: "Finance", href: "/finance", icon: CircleDollarSign },
      { title: "Announcements", href: "/announcements", icon: Bell },
      { title: "Chat", href: "/chat", icon: MessageCircle },
      { title: "Inventory", href: "/inventory", icon: Package }
    ]
  },
  {
    title: "Admin",
    items: [
      { title: "Settings", href: "/settings", icon: Settings },
      { title: "Help", href: "/help", icon: HelpCircle },
      { title: "Profile", href: "/profile", icon: Activity }
    ]
  }
];

export const navigation = navigationGroups.flatMap((group) => group.items);

export const attendanceTrend = [
  { name: "Mon", present: 94, late: 3, absent: 3 },
  { name: "Tue", present: 91, late: 4, absent: 5 },
  { name: "Wed", present: 96, late: 2, absent: 2 },
  { name: "Thu", present: 93, late: 3, absent: 4 },
  { name: "Fri", present: 89, late: 5, absent: 6 }
];

export const revenueTrend = [
  { name: "Jan", value: 58 },
  { name: "Feb", value: 64 },
  { name: "Mar", value: 71 },
  { name: "Apr", value: 69 },
  { name: "May", value: 84 },
  { name: "Jun", value: 92 },
  { name: "Jul", value: 101 }
];

export const gradeDistribution = [
  { name: "A", value: 38 },
  { name: "B", value: 31 },
  { name: "C", value: 18 },
  { name: "D", value: 8 },
  { name: "F", value: 5 }
];

export const students = [
  {
    name: "Aisha Karimova",
    group: "Grade 8A",
    program: "Cambridge Math",
    attendance: "96%",
    grade: "A",
    balance: "$0",
    status: "Excellent",
    guardian: "Nodira Karimova",
    email: "aisha.k@academy.uz"
  },
  {
    name: "Daniel Park",
    group: "IELTS B2",
    program: "English Intensive",
    attendance: "88%",
    grade: "B+",
    balance: "$120",
    status: "Watch",
    guardian: "Mina Park",
    email: "daniel.p@academy.uz"
  },
  {
    name: "Mira Lee",
    group: "Robotics 1",
    program: "STEM Lab",
    attendance: "91%",
    grade: "A-",
    balance: "$0",
    status: "Strong",
    guardian: "Hana Lee",
    email: "mira.l@academy.uz"
  },
  {
    name: "Otabek Saidov",
    group: "Grade 6C",
    program: "Foundation",
    attendance: "74%",
    grade: "C",
    balance: "$260",
    status: "At risk",
    guardian: "Aziz Saidov",
    email: "otabek.s@academy.uz"
  },
  {
    name: "Sofia Miller",
    group: "SAT Advanced",
    program: "University Prep",
    attendance: "98%",
    grade: "A+",
    balance: "$0",
    status: "Excellent",
    guardian: "Laura Miller",
    email: "sofia.m@academy.uz"
  }
];

export const teachers = [
  ["Kamila Rakhimova", "Mathematics", "8 classes", "97% attendance", "$2,800"],
  ["James Wilson", "English", "6 classes", "94% attendance", "$3,100"],
  ["Dilshod Nabiyev", "Computer Science", "5 classes", "92% attendance", "$2,650"],
  ["Elena Petrova", "Physics", "4 classes", "90% attendance", "$2,420"]
];

export const schedule = [
  ["08:30", "Mathematics", "Grade 8A", "Room 204", "Kamila R."],
  ["10:00", "English Speaking", "IELTS B2", "Studio 2", "James W."],
  ["12:30", "AI Lab", "IT Academy", "Lab 4", "Dilshod N."],
  ["15:00", "Parent meetings", "Reception", "Online", "Manager"]
];

export const transactions = [
  ["INV-2048", "Sofia Miller", "$680", "Paid", "Stripe", "Jul 21"],
  ["INV-2047", "Daniel Park", "$120", "Pending", "Payme", "Jul 20"],
  ["INV-2046", "Otabek Saidov", "$260", "Overdue", "Cash", "Jul 18"],
  ["INV-2045", "Mira Lee", "$540", "Paid", "Click", "Jul 18"]
];

export const activity = [
  "AI flagged 7 students with declining attendance",
  "12 homework submissions graded by English department",
  "Finance reconciled 38 successful payments",
  "New announcement pinned for IELTS groups"
];

export const moduleCopy: Record<string, { eyebrow: string; title: string; description: string; stats: string[]; actions: string[] }> = {
  teachers: {
    eyebrow: "People operations",
    title: "Teachers",
    description: "Manage teacher profiles, assigned subjects, schedules, attendance statistics, payroll signals, documents and classroom communication.",
    stats: ["126 teachers", "23 on leave", "94% attendance", "18 documents pending"],
    actions: ["Add teacher", "Assign class", "Review salary", "Send announcement"]
  },
  parents: {
    eyebrow: "Family communication",
    title: "Parents",
    description: "Give reception and managers a clean view of guardians, children, payments, message history, meetings and consent documents.",
    stats: ["1,482 guardians", "92 unread", "38 meetings", "11 urgent notes"],
    actions: ["Message parent", "Schedule meeting", "Send invoice", "Export contacts"]
  },
  classes: {
    eyebrow: "Academic structure",
    title: "Classes",
    description: "Track sections, capacity, assigned teachers, subject plans, attendance, performance and room allocation in one operational view.",
    stats: ["84 classes", "12 full", "7 rooms free", "96% scheduled"],
    actions: ["Create class", "Assign teacher", "Open schedule", "Capacity report"]
  },
  subjects: {
    eyebrow: "Curriculum",
    title: "Subjects",
    description: "Organize subjects, syllabus units, learning outcomes, assessment rules, linked teachers and AI lesson-plan generation.",
    stats: ["46 subjects", "312 units", "28 exams", "91% mapped"],
    actions: ["Add subject", "Generate plan", "Map teacher", "Review syllabus"]
  },
  homework: {
    eyebrow: "Learning workflow",
    title: "Homework",
    description: "Create assignments, monitor submissions, review attachments, comment on work and generate homework from lesson objectives.",
    stats: ["142 active", "514 submitted", "38 late", "14 need review"],
    actions: ["Generate homework", "Review queue", "Send reminder", "Export status"]
  },
  assignments: {
    eyebrow: "Assessment flow",
    title: "Assignments",
    description: "Manage coursework, deadlines, rubrics, submission status, teacher comments, attachments and AI review support.",
    stats: ["76 assigned", "22 drafts", "16 overdue", "89% completion"],
    actions: ["Create assignment", "Attach rubric", "Bulk grade", "Notify class"]
  },
  exams: {
    eyebrow: "Exam control",
    title: "Exams",
    description: "Plan exam schedules, rooms, invigilators, results, analytics, grade release and AI-generated paper drafts.",
    stats: ["18 upcoming", "9 rooms", "4 conflicts", "82% prepared"],
    actions: ["Schedule exam", "Generate exam", "Assign room", "Publish result"]
  },
  reports: {
    eyebrow: "Export center",
    title: "Reports",
    description: "Generate attendance, finance, grade, teacher, student and custom reports as PDF, Excel or CSV with natural language prompts.",
    stats: ["38 templates", "17 scheduled", "5 drafts", "99 exports"],
    actions: ["Generate report", "Schedule export", "Create template", "Ask AI"]
  },
  analytics: {
    eyebrow: "Executive intelligence",
    title: "Analytics",
    description: "Understand performance, revenue, admissions, retention, attendance, risk and learning outcomes through beautiful analytics.",
    stats: ["12% growth", "94% retention", "$101k MRR", "8 risk alerts"],
    actions: ["Open forecast", "Compare cohorts", "Export board deck", "Ask AI"]
  },
  settings: {
    eyebrow: "Workspace control",
    title: "Settings",
    description: "Configure school identity, roles, permissions, billing, integrations, notifications, academic years and security preferences.",
    stats: ["8 roles", "42 permissions", "6 integrations", "2FA enabled"],
    actions: ["Edit brand", "Manage roles", "Connect app", "Audit log"]
  },
  help: {
    eyebrow: "Success hub",
    title: "Help",
    description: "Give teams onboarding checklists, product guides, support tickets, training resources and AI help for everyday tasks.",
    stats: ["24 guides", "3 open tickets", "98% SLA", "12 videos"],
    actions: ["Open ticket", "Start tour", "Read guide", "Contact support"]
  },
  profile: {
    eyebrow: "Account",
    title: "Profile",
    description: "Manage personal details, notification rules, security, connected accounts, language, theme and workspace preferences.",
    stats: ["Owner role", "2FA active", "6 devices", "English UI"],
    actions: ["Edit profile", "Security", "Preferences", "Sessions"]
  },
  inventory: {
    eyebrow: "Operations",
    title: "Inventory",
    description: "Track classroom equipment, books, devices, lab materials, procurement requests, stock movement and assigned assets.",
    stats: ["1,920 assets", "32 low stock", "18 assigned", "6 requests"],
    actions: ["Add asset", "Request stock", "Scan QR", "Export list"]
  }
};
