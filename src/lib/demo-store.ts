import {
  classes as classSeed,
  homeworks as hwSeed,
  payments as paySeed,
  students as studentSeed,
  teachers as teacherSeed,
} from "@/data/mock";
import { makePdf } from "./auth";

export type DemoStudent = {
  id: string;
  name: string;
  grade: string;
  gender: string;
  gpa: number;
  attendance: number;
  risk: number;
  riskReasons: string;
  balance: number;
  guardian: string;
  guardianPhone: string;
  blood: string;
  allergy: string;
  behavior: string;
  joined: string;
  createdAt: Date;
};

export type DemoTeacher = {
  id: string;
  name: string;
  subject: string;
  classesText: string;
  phone: string;
  email: string;
  rating: number;
  load: number;
  salary: number;
  status: string;
  joined: string;
};

export type DemoClass = {
  id: string;
  grade: number;
  section: string;
  room: string;
  teacher: string;
  count: number;
  capacity: number;
  avg: number;
  attendance: number;
};

export type DemoPayment = {
  id: string;
  student: string;
  klass: string;
  item: string;
  amount: number;
  method: string;
  status: string;
  date: string;
  invoice: string;
};

export type DemoHomework = {
  id: number;
  title: string;
  subject: string;
  klass: string;
  due: string;
  dueIn: string;
  submitted: number;
  total: number;
  status: string;
  teacher: string;
  ai: boolean;
  attachments: number;
};

export type DemoHomeworkFile = {
  id: number;
  homeworkId: number;
  name: string;
  size: number;
  data: string;
  uploadedBy: string;
  createdAt: Date;
};

type DemoStore = {
  students: DemoStudent[];
  teachers: DemoTeacher[];
  classes: DemoClass[];
  payments: DemoPayment[];
  homeworks: DemoHomework[];
  homeworkFiles: DemoHomeworkFile[];
};

const globalForDemo = globalThis as typeof globalThis & {
  __maktabDemoStore?: DemoStore;
};

function store(): DemoStore {
  if (!globalForDemo.__maktabDemoStore) {
    const initialHws: DemoHomework[] = hwSeed.map((h, i) => ({
      id: i + 1,
      title: h.title,
      subject: h.subject,
      klass: h.klass,
      due: h.due,
      dueIn: h.dueIn,
      submitted: h.submitted,
      total: h.total,
      status: h.status,
      teacher: h.teacher,
      ai: Boolean(h.ai),
      attachments: h.attachments,
    }));

    const initialFiles: DemoHomeworkFile[] = [
      {
        id: 1,
        homeworkId: 1,
        name: "problem-set-12.pdf",
        size: 1024,
        data: makePdf("Quadratic equations - problem set 12", [
          "Class 7A - Mathematics - Mr. Rustam Abdullayev",
          "",
          "1. Solve 3x - 7 = 2x + 5",
          "2. Factor x^2 - 9x + 20",
          "3. Rectangle perimeter 36cm, length 4cm more than width.",
          "   Find both sides.",
          "",
          "Submit as a single PDF before the deadline.",
        ]),
        uploadedBy: "Rustam Abdullayev",
        createdAt: new Date(),
      },
      {
        id: 2,
        homeworkId: 1,
        name: "answer-key-teachers.pdf",
        size: 512,
        data: makePdf("Answer key (teachers only)", [
          "1. x = 12   2. (x-4)(x-5)   3. 7 x 11 cm, 77 cm^2",
        ]),
        uploadedBy: "Rustam Abdullayev",
        createdAt: new Date(),
      },
      {
        id: 3,
        homeworkId: 2,
        name: "essay-rubric.pdf",
        size: 768,
        data: makePdf("Essay rubric - My favourite season", [
          "Grammar 30% - Vocabulary 30% - Structure 25% - Creativity 15%",
          "Minimum 80 words. Use at least 5 time linkers.",
        ]),
        uploadedBy: "Dilbar Xusanova",
        createdAt: new Date(),
      },
    ];

    globalForDemo.__maktabDemoStore = {
      students: studentSeed.map((s) => ({
        id: s.id,
        name: s.name,
        grade: s.grade,
        gender: s.gender,
        gpa: s.gpa,
        attendance: s.attendance,
        risk: s.risk,
        riskReasons: JSON.stringify(s.riskReasons),
        balance: s.balance,
        guardian: s.guardian,
        guardianPhone: s.guardianPhone,
        blood: s.blood,
        allergy: s.allergy,
        behavior: s.behavior,
        joined: s.joined,
        createdAt: new Date(),
      })),
      teachers: teacherSeed.map((t) => ({
        id: t.id,
        name: t.name,
        subject: t.subject,
        classesText: t.classes.join(","),
        phone: t.phone,
        email: t.email,
        rating: t.rating,
        load: t.load,
        salary: t.salary,
        status: t.status,
        joined: t.joined,
      })),
      classes: classSeed.map((c) => ({
        id: c.id,
        grade: c.grade,
        section: c.section,
        room: c.room,
        teacher: c.teacher,
        count: c.count,
        capacity: c.capacity,
        avg: c.avg,
        attendance: c.attendance,
      })),
      payments: paySeed.map((p) => ({
        id: p.id,
        student: p.student,
        klass: p.klass,
        item: p.item,
        amount: p.amount,
        method: p.method,
        status: p.status,
        date: p.date,
        invoice: p.invoice,
      })),
      homeworks: initialHws,
      homeworkFiles: initialFiles,
    };
  }
  return globalForDemo.__maktabDemoStore;
}

export function demoListStudents() {
  return store().students;
}

export function demoListTeachers() {
  return store().teachers;
}

export function demoListClasses() {
  return store().classes;
}

export function demoListPayments() {
  return store().payments;
}

export function demoListHomeworks() {
  return store().homeworks;
}

export function demoListHomeworkFiles(homeworkId: number) {
  return store().homeworkFiles.filter((f) => f.homeworkId === homeworkId);
}

export function demoGetHomeworkFile(id: number) {
  return store().homeworkFiles.find((f) => f.id === id);
}

export function demoClassIds() {
  return store().classes.map((c) => c.id);
}

export function demoAddStudent(input: {
  name: string;
  grade: string;
  gender?: string;
  guardian: string;
  guardianPhone: string;
  blood?: string;
  allergy?: string;
  balance?: number;
}): { student?: DemoStudent; error?: string; status?: number } {
  const s = store();
  if (!s.classes.some((c) => c.id === input.grade)) {
    return { error: `Class ${input.grade} does not exist`, status: 400 };
  }
  if (s.students.some((x) => x.name === input.name)) {
    return {
      error: `${input.name} is already enrolled — check the directory`,
      status: 409,
    };
  }
  const student: DemoStudent = {
    id: `ST-${1500 + s.students.length}`,
    name: input.name,
    grade: input.grade,
    gender: input.gender ?? "M",
    gpa: 4.0,
    attendance: 95,
    risk: 10,
    riskReasons: "[]",
    balance: input.balance ?? 0,
    guardian: input.guardian,
    guardianPhone: input.guardianPhone,
    blood: input.blood ?? "O+",
    allergy: input.allergy ?? "None",
    behavior: "Good",
    joined: new Date().toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    }),
    createdAt: new Date(),
  };
  s.students.unshift(student);
  const klass = s.classes.find((c) => c.id === input.grade);
  if (klass) klass.count += 1;
  return { student };
}

export function demoAddTeacher(input: {
  name: string;
  subject: string;
  email: string;
  phone: string;
  classes: string[];
  load?: number;
  salary?: number;
}): { teacher?: DemoTeacher; error?: string; status?: number } {
  const s = store();
  const validIds = demoClassIds();
  const unknown = input.classes.filter((id) => !validIds.includes(id));
  if (unknown.length > 0) {
    return {
      error: `Unknown classes: ${unknown.join(", ")} — pick from the list`,
      status: 400,
    };
  }
  const email = input.email.toLowerCase();
  if (s.teachers.some((t) => t.email === email)) {
    return { error: "A teacher with this email already exists", status: 409 };
  }
  const teacher: DemoTeacher = {
    id: `T-${String(Date.now()).slice(-4)}`,
    name: input.name,
    subject: input.subject,
    email,
    phone: input.phone,
    classesText: input.classes.join(","),
    rating: 4.5,
    load: Math.min(35, Math.max(1, input.load ?? 20)),
    salary: Math.max(0, input.salary ?? 7_000_000),
    status: "On campus",
    joined: new Date().toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    }),
  };
  s.teachers.unshift(teacher);
  return { teacher };
}

export function demoAddClass(input: {
  grade: number;
  section: string;
  room: string;
  teacher: string;
  capacity: number;
}): { klass?: DemoClass; error?: string; status?: number } {
  const s = store();
  const id = `${input.grade}${input.section}`;
  if (s.classes.some((c) => c.id === id)) {
    return {
      error: `Class ${id} already exists — pick another section`,
      status: 409,
    };
  }
  const klass: DemoClass = {
    id,
    grade: input.grade,
    section: input.section,
    room: input.room,
    teacher: input.teacher,
    capacity: input.capacity,
    count: 0,
    avg: 4.0,
    attendance: 95,
  };
  s.classes.push(klass);
  return { klass };
}

export function demoUpdatePayment(
  id: string,
  status: string,
): { payment?: DemoPayment; error?: string; status?: number } {
  const s = store();
  const payment = s.payments.find((p) => p.id === id);
  if (!payment) return { error: "Transaction not found", status: 404 };
  payment.status = status;
  if (status === "paid") payment.date = "Just now";
  return { payment };
}

export function demoAddHomework(input: {
  title: string;
  subject: string;
  klass: string;
  due: string;
  dueIn: string;
  total: number;
  ai: boolean;
  teacher: string;
  files?: { name: string; size: number; data: string }[];
}): DemoHomework {
  const s = store();
  const id = s.homeworks.length + 1;
  const hw: DemoHomework = {
    id,
    title: input.title,
    subject: input.subject,
    klass: input.klass,
    due: input.due,
    dueIn: input.dueIn,
    submitted: 0,
    total: input.total,
    status: "open",
    teacher: input.teacher,
    ai: input.ai,
    attachments: input.files?.length ?? 0,
  };
  s.homeworks.unshift(hw);

  if (input.files) {
    for (const f of input.files) {
      const fileId = s.homeworkFiles.length + 1;
      s.homeworkFiles.push({
        id: fileId,
        homeworkId: id,
        name: f.name,
        size: f.size,
        data: f.data,
        uploadedBy: input.teacher,
        createdAt: new Date(),
      });
    }
  }

  return hw;
}

