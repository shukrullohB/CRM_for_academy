/* ------------------------------------------------------------------ */
/*  Maktab OS — seeded demo data for every module                      */
/* ------------------------------------------------------------------ */

export type AttStatus = "present" | "absent" | "late" | "excused";

export interface Student {
  id: string;
  name: string;
  grade: string; // "7A"
  gender: "M" | "F";
  gpa: number; // 0-5
  attendance: number; // %
  risk: number; // 0-100
  riskReasons: string[];
  balance: number; // UZS owed (0 = clear)
  guardian: string;
  guardianPhone: string;
  blood: string;
  allergy: string;
  behavior: "Excellent" | "Good" | "Fair" | "Watch";
  trend: number[]; // last 8 average grades
  joined: string;
  docs: string[];
  notes: { by: string; text: string; date: string }[];
}

export interface Teacher {
  id: string;
  name: string;
  subject: string;
  classes: string[];
  phone: string;
  email: string;
  rating: number;
  load: number; // lessons / week
  salary: number;
  status: "On campus" | "Teaching" | "Away" | "On leave";
  trend: number[];
  joined: string;
}

export interface ClassRoom {
  id: string; // "7A"
  grade: number;
  section: string;
  room: string;
  teacher: string;
  count: number;
  capacity: number;
  avg: number;
  attendance: number;
  trend: number[];
  subjects: string[];
}

const S = (
  id: string, name: string, grade: string, gender: "M" | "F", gpa: number,
  attendance: number, risk: number, riskReasons: string[], balance: number,
  guardian: string, guardianPhone: string, blood: string, allergy: string,
  behavior: Student["behavior"], trend: number[], joined: string,
): Student => ({
  id, name, grade, gender, gpa, attendance, risk, riskReasons, balance,
  guardian, guardianPhone, blood, allergy, behavior, trend, joined,
  docs: ["Birth certificate.pdf", "Enrollment form.pdf", "Medical record.pdf"],
  notes: [],
});

export const students: Student[] = [
  S("ST-1042", "Aziz Karimov", "7A", "M", 4.7, 97, 6, [], 0, "Ravshan Karimov", "+998 90 123 4501", "O+", "None", "Excellent", [4.5,4.6,4.6,4.7,4.7,4.8,4.7,4.7], "Sep 2022"),
  S("ST-1077", "Dilnoza Rashidova", "7A", "F", 4.9, 99, 3, [], 0, "Malika Rashidova", "+998 91 554 2210", "A+", "Peanuts", "Excellent", [4.8,4.8,4.9,4.9,5.0,4.9,4.9,4.9], "Sep 2022"),
  S("ST-1103", "Jasur Toshpo'latov", "8B", "M", 3.2, 82, 68, ["9 unexcused absences", "Math grade dropped 22%"], 480000, "Botir Toshpo'latov", "+998 93 110 8874", "B+", "None", "Watch", [4.1,4.0,3.8,3.6,3.5,3.3,3.2,3.2], "Jan 2023"),
  S("ST-1121", "Madina Yusupova", "6A", "F", 4.4, 95, 12, [], 0, "Nodira Yusupova", "+998 94 671 3345", "O-", "Penicillin", "Good", [4.2,4.3,4.3,4.4,4.5,4.4,4.4,4.4], "Sep 2023"),
  S("ST-1156", "Bekzod Normatov", "9A", "M", 3.8, 91, 34, ["Physics below 3.0", "Late 6 times this month"], 1200000, "Alisher Normatov", "+998 90 908 1123", "AB+", "None", "Fair", [4.2,4.1,4.0,3.9,3.8,3.8,3.7,3.8], "Sep 2021"),
  S("ST-1188", "Sevara Alimova", "7B", "F", 4.6, 96, 8, [], 0, "Dilfuza Alimova", "+998 95 220 7641", "A-", "None", "Excellent", [4.5,4.5,4.6,4.6,4.7,4.6,4.6,4.6], "Sep 2022"),
  S("ST-1204", "Otabek Rahimov", "10A", "M", 4.1, 93, 18, [], 350000, "Shavkat Rahimov", "+998 97 445 9012", "O+", "Dust mites", "Good", [4.0,4.0,4.1,4.2,4.1,4.1,4.0,4.1], "Sep 2020"),
  S("ST-1239", "Gulnora Saidova", "5B", "F", 4.8, 98, 4, [], 0, "Zulfiya Saidova", "+998 91 733 2286", "B-", "None", "Excellent", [4.7,4.7,4.8,4.8,4.8,4.9,4.8,4.8], "Sep 2024"),
  S("ST-1250", "Farrukh Ergashev", "8A", "M", 2.9, 76, 84, ["Attendance below 80%", "3 subjects failing", "Guardian unreachable 2x"], 960000, "Karim Ergashev", "+998 90 315 6720", "O+", "None", "Watch", [3.6,3.5,3.3,3.2,3.1,3.0,2.9,2.9], "Mar 2022"),
  S("ST-1266", "Nigora Qodirova", "9B", "F", 4.3, 94, 15, [], 0, "Sanobar Qodirova", "+998 93 664 8890", "A+", "None", "Good", [4.2,4.2,4.3,4.4,4.3,4.3,4.4,4.3], "Sep 2021"),
  S("ST-1281", "Sardor Ismoilov", "6B", "M", 3.9, 90, 27, ["English below 3.2"], 0, "Firdavs Ismoilov", "+998 94 812 4467", "B+", "Lactose", "Good", [4.0,3.9,3.9,3.8,3.9,3.8,3.9,3.9], "Sep 2023"),
  S("ST-1297", "Umida Bahromova", "11A", "F", 4.9, 99, 2, [], 0, "Bahrom Yusupov", "+998 95 903 1174", "O-", "None", "Excellent", [4.8,4.9,4.9,4.9,5.0,4.9,4.9,4.9], "Sep 2019"),
  S("ST-1312", "Shohruh Abdullayev", "10A", "M", 3.5, 87, 45, ["Chemistry dropped to 2.8", "Homework missing 4x"], 720000, "Marat Abdullayev", "+998 97 220 5583", "A-", "None", "Fair", [4.0,3.9,3.8,3.7,3.6,3.5,3.5,3.5], "Sep 2020"),
  S("ST-1328", "Kamola Sharipova", "5A", "F", 4.5, 96, 9, [], 0, "Nilufar Sharipova", "+998 91 402 7719", "O+", "None", "Excellent", [4.4,4.4,4.5,4.5,4.6,4.5,4.5,4.5], "Sep 2024"),
  S("ST-1343", "Doston Umarov", "7B", "M", 4.0, 92, 21, [], 150000, "Zafar Umarov", "+998 90 667 3341", "B+", "None", "Good", [3.9,4.0,4.0,4.1,4.0,4.0,4.1,4.0], "Sep 2022"),
  S("ST-1359", "Laylo Mirzayeva", "8A", "F", 4.6, 97, 7, [], 0, "Olim Mirzayev", "+998 93 518 9902", "A+", "Bee stings", "Excellent", [4.5,4.6,4.6,4.6,4.7,4.6,4.6,4.6], "Sep 2021"),
  S("ST-1374", "Timur G'aniyev", "9A", "M", 3.1, 84, 72, ["IT failing despite strength claim", "5 absences this month"], 600000, "Rustam G'aniyev", "+998 94 330 6615", "O+", "None", "Watch", [3.8,3.7,3.5,3.4,3.3,3.2,3.1,3.1], "Sep 2021"),
  S("ST-1390", "Zarina Islomova", "6A", "F", 4.2, 95, 13, [], 0, "Muhabbat Islomova", "+998 95 774 2098", "B-", "None", "Good", [4.1,4.2,4.2,4.3,4.2,4.2,4.3,4.2], "Sep 2023"),
  S("ST-1405", "Javlon Ruziyev", "11A", "M", 4.4, 94, 11, [], 0, "Hamid Ruziyev", "+998 97 615 8830", "A-", "None", "Good", [4.3,4.3,4.4,4.4,4.5,4.4,4.4,4.4], "Sep 2019"),
  S("ST-1421", "Malika Tursunova", "5B", "F", 4.7, 98, 5, [], 0, "Saida Tursunova", "+998 91 208 4457", "O+", "None", "Excellent", [4.6,4.6,4.7,4.7,4.7,4.8,4.7,4.7], "Sep 2024"),
  S("ST-1436", "Bobur Xudoyberdiyev", "8B", "M", 3.6, 88, 38, ["History 2.6 this term"], 280000, "Erkin Xudoyberdiyev", "+998 90 881 7264", "B+", "None", "Fair", [3.9,3.8,3.8,3.7,3.6,3.6,3.7,3.6], "Sep 2021"),
  S("ST-1452", "Rena Fatxullayeva", "7A", "F", 4.3, 93, 17, [], 0, "Lola Fatxullayeva", "+998 93 940 1187", "A+", "None", "Good", [4.2,4.3,4.3,4.2,4.3,4.4,4.3,4.3], "Sep 2022"),
  S("ST-1467", "Islom Berdiyev", "9B", "M", 3.4, 86, 52, ["2 subjects failing", "Late fees 2 months"], 1350000, "Nuriddin Berdiyev", "+998 94 129 5503", "O-", "None", "Fair", [3.8,3.7,3.6,3.5,3.5,3.4,3.4,3.4], "Sep 2021"),
  S("ST-1483", "Sanobar Yo'ldosheva", "10A", "F", 4.8, 97, 4, [], 0, "Yo'ldosh Yo'ldoshev", "+998 95 606 3372", "B-", "None", "Excellent", [4.7,4.7,4.8,4.8,4.8,4.8,4.9,4.8], "Sep 2020"),
];

export const teachers: Teacher[] = [
  { id: "T-01", name: "Rustam Abdullayev", subject: "Mathematics", classes: ["7A", "7B", "9A", "10A"], phone: "+998 90 111 2233", email: "r.abdullayev@maktab.uz", rating: 4.8, load: 24, salary: 8200000, status: "Teaching", trend: [4.6,4.7,4.7,4.8,4.8,4.8], joined: "Aug 2019" },
  { id: "T-02", name: "Dilbar Xusanova", subject: "English", classes: ["5A", "6A", "6B", "8A"], phone: "+998 91 222 3344", email: "d.xusanova@maktab.uz", rating: 4.9, load: 26, salary: 8600000, status: "On campus", trend: [4.8,4.8,4.9,4.9,4.9,4.9], joined: "Aug 2018" },
  { id: "T-03", name: "Sherzod Toshmatov", subject: "Physics", classes: ["8A", "8B", "9A", "9B"], phone: "+998 93 333 4455", email: "s.toshmatov@maktab.uz", rating: 4.5, load: 22, salary: 7900000, status: "Teaching", trend: [4.4,4.5,4.5,4.6,4.5,4.5], joined: "Aug 2020" },
  { id: "T-04", name: "Nilufar Ortiqova", subject: "Chemistry", classes: ["8B", "9A", "10A", "11A"], phone: "+998 94 444 5566", email: "n.ortiqova@maktab.uz", rating: 4.6, load: 20, salary: 7800000, status: "On campus", trend: [4.5,4.6,4.6,4.6,4.7,4.6], joined: "Aug 2020" },
  { id: "T-05", name: "Akmal Raximov", subject: "History", classes: ["6A", "7A", "8B", "11A"], phone: "+998 95 555 6677", email: "a.raximov@maktab.uz", rating: 4.3, load: 21, salary: 7200000, status: "Away", trend: [4.4,4.3,4.3,4.2,4.3,4.3], joined: "Aug 2021" },
  { id: "T-06", name: "Zilola Mirzayeva", subject: "Biology", classes: ["5B", "6B", "7B", "9B"], phone: "+998 97 666 7788", email: "z.mirzayeva@maktab.uz", rating: 4.7, load: 23, salary: 7600000, status: "On campus", trend: [4.6,4.6,4.7,4.7,4.7,4.7], joined: "Aug 2019" },
  { id: "T-07", name: "O'ktam Safarov", subject: "IT & CS", classes: ["7A", "8A", "9A", "10A", "11A"], phone: "+998 90 777 8899", email: "o.safarov@maktab.uz", rating: 4.9, load: 28, salary: 9400000, status: "Teaching", trend: [4.7,4.8,4.8,4.9,4.9,4.9], joined: "Jan 2019" },
  { id: "T-08", name: "Gulchehra Norboyeva", subject: "Literature", classes: ["5A", "5B", "6A", "7B"], phone: "+998 91 888 9900", email: "g.norboyeva@maktab.uz", rating: 4.6, load: 22, salary: 7400000, status: "On campus", trend: [4.5,4.6,4.6,4.6,4.6,4.6], joined: "Aug 2017" },
  { id: "T-09", name: "Bobur Qodirov", subject: "PE", classes: ["5A", "6B", "8B", "10A"], phone: "+998 93 999 0011", email: "b.qodirov@maktab.uz", rating: 4.4, load: 24, salary: 6800000, status: "On leave", trend: [4.4,4.4,4.3,4.4,4.4,4.4], joined: "Aug 2022" },
  { id: "T-10", name: "Shahnoza Yusupova", subject: "Geography", classes: ["6B", "7B", "9B", "11A"], phone: "+998 94 000 1122", email: "s.yusupova@maktab.uz", rating: 4.5, load: 19, salary: 7100000, status: "On campus", trend: [4.4,4.5,4.5,4.5,4.6,4.5], joined: "Aug 2021" },
];

export const classes: ClassRoom[] = [
  { id: "5A", grade: 5, section: "A", room: "101", teacher: "Gulchehra Norboyeva", count: 24, capacity: 28, avg: 4.5, attendance: 96, trend: [4.3,4.4,4.4,4.5,4.5,4.5], subjects: ["Math", "English", "Literature", "Biology", "PE"] },
  { id: "5B", grade: 5, section: "B", room: "102", teacher: "Zilola Mirzayeva", count: 26, capacity: 28, avg: 4.6, attendance: 97, trend: [4.5,4.5,4.6,4.6,4.6,4.6], subjects: ["Math", "English", "Literature", "Biology", "PE"] },
  { id: "6A", grade: 6, section: "A", room: "105", teacher: "Dilbar Xusanova", count: 25, capacity: 28, avg: 4.3, attendance: 95, trend: [4.2,4.3,4.3,4.4,4.3,4.3], subjects: ["Math", "English", "History", "Geography", "IT"] },
  { id: "6B", grade: 6, section: "B", room: "106", teacher: "Shahnoza Yusupova", count: 27, capacity: 28, avg: 4.1, attendance: 93, trend: [4.0,4.0,4.1,4.2,4.1,4.1], subjects: ["Math", "English", "History", "Geography", "IT"] },
  { id: "7A", grade: 7, section: "A", room: "108", teacher: "Rustam Abdullayev", count: 26, capacity: 30, avg: 4.4, attendance: 96, trend: [4.3,4.3,4.4,4.4,4.4,4.4], subjects: ["Math", "English", "Physics", "IT", "History"] },
  { id: "7B", grade: 7, section: "B", room: "109", teacher: "Sevara Alimova", count: 28, capacity: 30, avg: 4.2, attendance: 94, trend: [4.1,4.2,4.2,4.2,4.3,4.2], subjects: ["Math", "English", "Physics", "IT", "History"] },
  { id: "8A", grade: 8, section: "A", room: "201", teacher: "Sherzod Toshmatov", count: 25, capacity: 30, avg: 4.0, attendance: 92, trend: [3.9,4.0,4.0,4.1,4.0,4.0], subjects: ["Math", "Physics", "Chemistry", "English", "IT"] },
  { id: "8B", grade: 8, section: "B", room: "202", teacher: "Nilufar Ortiqova", count: 29, capacity: 30, avg: 3.7, attendance: 89, trend: [3.8,3.8,3.7,3.7,3.6,3.7], subjects: ["Math", "Physics", "Chemistry", "English", "IT"] },
  { id: "9A", grade: 9, section: "A", room: "204", teacher: "O'ktam Safarov", count: 24, capacity: 30, avg: 3.9, attendance: 90, trend: [4.0,3.9,3.9,3.8,3.9,3.9], subjects: ["Math", "Physics", "Chemistry", "IT", "Geography"] },
  { id: "9B", grade: 9, section: "B", room: "205", teacher: "Zilola Mirzayeva", count: 26, capacity: 30, avg: 4.0, attendance: 91, trend: [3.9,4.0,4.0,4.0,4.1,4.0], subjects: ["Math", "Physics", "Chemistry", "IT", "Geography"] },
  { id: "10A", grade: 10, section: "A", room: "208", teacher: "Rustam Abdullayev", count: 22, capacity: 28, avg: 4.1, attendance: 93, trend: [4.0,4.0,4.1,4.1,4.2,4.1], subjects: ["Math", "Physics", "Chemistry", "IT", "History"] },
  { id: "11A", grade: 11, section: "A", room: "210", teacher: "Umida Bahromova", count: 21, capacity: 28, avg: 4.5, attendance: 96, trend: [4.4,4.4,4.5,4.5,4.5,4.5], subjects: ["Math", "Physics", "Chemistry", "History", "Geography"] },
];

/* ---------------- today ---------------- */

export interface Lesson {
  id: string; time: string; end: string; klass: string; subject: string;
  teacher: string; room: string; status: "done" | "live" | "next";
  subjectColor: string;
}

export const todayLessons: Lesson[] = [
  { id: "L1", time: "08:00", end: "08:45", klass: "7A", subject: "Mathematics", teacher: "Rustam Abdullayev", room: "108", status: "done", subjectColor: "var(--color-lake-500)" },
  { id: "L2", time: "09:00", end: "09:45", klass: "9A", subject: "Physics", teacher: "Sherzod Toshmatov", room: "204", status: "done", subjectColor: "var(--color-coral-500)" },
  { id: "L3", time: "10:10", end: "10:55", klass: "8A", subject: "IT & CS", teacher: "O'ktam Safarov", room: "Lab 2", status: "live", subjectColor: "var(--color-pine-500)" },
  { id: "L4", time: "11:10", end: "11:55", klass: "6A", subject: "English", teacher: "Dilbar Xusanova", room: "105", status: "next", subjectColor: "var(--color-gold-500)" },
  { id: "L5", time: "12:30", end: "13:15", klass: "11A", subject: "Chemistry", teacher: "Nilufar Ortiqova", room: "Lab 1", status: "next", subjectColor: "#8b5cf6" },
  { id: "L6", time: "13:30", end: "14:15", klass: "5B", subject: "Biology", teacher: "Zilola Mirzayeva", room: "102", status: "next", subjectColor: "#0d9488" },
];

export const todayAttendance = { present: 268, late: 14, absent: 17, excused: 8 };
export const attendanceWeek = [
  { day: "Mon", present: 271, absent: 19, late: 11, excused: 6 },
  { day: "Tue", present: 275, absent: 14, late: 12, excused: 6 },
  { day: "Wed", present: 269, absent: 20, late: 10, excused: 8 },
  { day: "Thu", present: 274, absent: 13, late: 13, excused: 7 },
  { day: "Fri", present: 266, absent: 21, late: 12, excused: 8 },
  { day: "Sat", present: 268, absent: 17, late: 14, excused: 8 },
];

/* ---------------- homework ---------------- */

export interface Homework {
  id: string; title: string; subject: string; klass: string; due: string;
  dueIn: string; submitted: number; total: number; status: "grading" | "open" | "closed";
  teacher: string; attachments: number; ai?: boolean;
}

export const homeworks: Homework[] = [
  { id: "H-88", title: "Quadratic equations — problem set 12", subject: "Mathematics", klass: "7A", due: "Today 18:00", dueIn: "in 6h", submitted: 21, total: 26, status: "grading", teacher: "Rustam Abdullayev", attachments: 2 },
  { id: "H-87", title: "Essay: My favourite season", subject: "English", klass: "6A", due: "Today 23:59", dueIn: "in 12h", submitted: 14, total: 25, status: "open", teacher: "Dilbar Xusanova", attachments: 0 },
  { id: "H-86", title: "Newton's laws lab report", subject: "Physics", klass: "9A", due: "Tomorrow 09:00", dueIn: "in 21h", submitted: 9, total: 24, status: "open", teacher: "Sherzod Toshmatov", attachments: 1 },
  { id: "H-85", title: "Periodic table quiz prep", subject: "Chemistry", klass: "8B", due: "Fri 12:00", dueIn: "in 2d", submitted: 4, total: 29, status: "open", teacher: "Nilufar Ortiqova", attachments: 1, ai: true },
  { id: "H-84", title: "WWII timeline worksheet", subject: "History", klass: "11A", due: "Mon 08:00", dueIn: "in 4d", submitted: 2, total: 21, status: "open", teacher: "Akmal Raximov", attachments: 3 },
  { id: "H-83", title: "Python loops — 5 exercises", subject: "IT & CS", klass: "10A", due: "Yesterday", dueIn: "overdue", submitted: 22, total: 22, status: "grading", teacher: "O'ktam Safarov", attachments: 0, ai: true },
  { id: "H-82", title: "Poem recitation practice", subject: "Literature", klass: "5B", due: "Closed Oct 12", dueIn: "done", submitted: 26, total: 26, status: "closed", teacher: "Gulchehra Norboyeva", attachments: 0 },
];

/* ---------------- grades ---------------- */

export const recentGrades = [
  { student: "Dilnoza Rashidova", klass: "7A", subject: "Mathematics", type: "Quiz", score: 5.0, time: "09:12" },
  { student: "Jasur Toshpo'latov", klass: "8B", subject: "Mathematics", type: "Homework", score: 2.8, time: "09:04" },
  { student: "Umida Bahromova", klass: "11A", subject: "Chemistry", type: "Midterm", score: 5.0, time: "Yesterday" },
  { student: "Timur G'aniyev", klass: "9A", subject: "IT & CS", type: "Quiz", score: 2.5, time: "Yesterday" },
  { student: "Laylo Mirzayeva", klass: "8A", subject: "Physics", type: "Lab", score: 4.6, time: "Yesterday" },
  { student: "Farrukh Ergashev", klass: "8A", subject: "History", type: "Homework", score: 2.0, time: "2d ago" },
];

export const performanceTrend = [3.9, 4.0, 4.05, 4.1, 4.0, 4.15, 4.2, 4.18, 4.25, 4.3];

/* ---------------- payments ---------------- */

export type PayMethod = "Click" | "Payme" | "Cash" | "Card" | "Bank" | "Stripe";

export interface Payment {
  id: string; student: string; klass: string; item: string; amount: number;
  method: PayMethod; status: "paid" | "pending" | "overdue"; date: string; invoice: string;
}

export const payments: Payment[] = [
  { id: "P-9931", student: "Aziz Karimov", klass: "7A", item: "October tuition", amount: 1500000, method: "Click", status: "paid", date: "Today 08:55", invoice: "INV-2417" },
  { id: "P-9930", student: "Gulnora Saidova", klass: "5B", item: "October tuition", amount: 1300000, method: "Payme", status: "paid", date: "Today 08:31", invoice: "INV-2416" },
  { id: "P-9929", student: "Jasur Toshpo'latov", klass: "8B", item: "September tuition", amount: 480000, method: "Cash", status: "overdue", date: "Due Sep 15", invoice: "INV-2311" },
  { id: "P-9928", student: "Otabek Rahimov", klass: "10A", item: "October tuition (partial)", amount: 350000, method: "Bank", status: "pending", date: "Due Oct 20", invoice: "INV-2402" },
  { id: "P-9927", student: "Madina Yusupova", klass: "6A", item: "October tuition", amount: 1300000, method: "Card", status: "paid", date: "Yesterday", invoice: "INV-2401" },
  { id: "P-9926", student: "Farrukh Ergashev", klass: "8A", item: "September tuition", amount: 960000, method: "Cash", status: "overdue", date: "Due Sep 15", invoice: "INV-2305" },
  { id: "P-9925", student: "Sanobar Yo'ldosheva", klass: "10A", item: "October tuition", amount: 1700000, method: "Stripe", status: "paid", date: "Yesterday", invoice: "INV-2399" },
  { id: "P-9924", student: "Islom Berdiyev", klass: "9B", item: "August + September", amount: 1350000, method: "Payme", status: "overdue", date: "Due Sep 15", invoice: "INV-2288" },
  { id: "P-9923", student: "Sevara Alimova", klass: "7B", item: "October tuition", amount: 1500000, method: "Click", status: "paid", date: "Oct 13", invoice: "INV-2395" },
  { id: "P-9922", student: "Shohruh Abdullayev", klass: "10A", item: "September balance", amount: 720000, method: "Payme", status: "pending", date: "Due Oct 18", invoice: "INV-2390" },
];

export const revenueMonthly = [
  { m: "Nov", v: 182 }, { m: "Dec", v: 196 }, { m: "Jan", v: 204 }, { m: "Feb", v: 211 },
  { m: "Mar", v: 198 }, { m: "Apr", v: 226 }, { m: "May", v: 231 }, { m: "Jun", v: 174 },
  { m: "Jul", v: 121 }, { m: "Aug", v: 208 }, { m: "Sep", v: 247 }, { m: "Oct", v: 263 },
]; // million so'm

export const revenueByMethod = [
  { label: "Click", value: 41, color: "#00A2E8" },
  { label: "Payme", value: 27, color: "#00D1B2" },
  { label: "Cash", value: 14, color: "var(--color-gold-500)" },
  { label: "Card", value: 9, color: "var(--color-lake-500)" },
  { label: "Bank", value: 6, color: "var(--color-pine-500)" },
  { label: "Stripe", value: 3, color: "#635BFF" },
];

/* ---------------- comms ---------------- */

export interface Announcement {
  id: string; title: string; body: string; category: "General" | "Academic" | "Event" | "Urgent" | "Fees";
  audience: string[]; pinned: boolean; priority: "normal" | "high"; unread: boolean;
  author: string; date: string; attachments: number;
}

export const announcements: Announcement[] = [
  { id: "A-1", title: "Parent–teacher conference — Saturday Oct 25", body: "All homeroom teachers will be available 09:00–13:00. Individual slots open in the app from Wednesday.", category: "Event", audience: ["Parents", "Teachers"], pinned: true, priority: "high", unread: true, author: "Feruza Karimova", date: "Today 08:15", attachments: 1 },
  { id: "A-2", title: "Autumn break: Oct 27 – Nov 2", body: "No classes during break. Homework deadlines shift automatically by 7 days.", category: "General", audience: ["Students", "Parents", "Teachers"], pinned: true, priority: "normal", unread: true, author: "Feruza Karimova", date: "Yesterday", attachments: 0 },
  { id: "A-3", title: "Math olympiad school round — results", body: "12 students qualified for the district round. Congratulations to Dilnoza R. (1st place, 98/100).", category: "Academic", audience: ["Students", "Teachers"], pinned: false, priority: "normal", unread: true, author: "Rustam Abdullayev", date: "Yesterday", attachments: 2 },
  { id: "A-4", title: "Overdue September fees — final reminder", body: "Accounts outstanding >30 days will be flagged for review after Friday. Contact the finance office for payment plans.", category: "Fees", audience: ["Parents"], pinned: false, priority: "high", unread: false, author: "Finance Office", date: "Oct 13", attachments: 1 },
  { id: "A-5", title: "New IT lab opens in Room 214", body: "20 new workstations, robotics kits and a 3D printer. Booking opens Monday.", category: "General", audience: ["Students", "Teachers"], pinned: false, priority: "normal", unread: false, author: "O'ktam Safarov", date: "Oct 12", attachments: 3 },
];

export interface ChatThread {
  id: string; name: string; type: "private" | "group"; role: string; online: boolean;
  unread: number; last: string; time: string; hue: number;
}

export interface ChatMsg {
  from: "me" | "them"; text: string; time: string;
  kind?: "text" | "voice" | "image" | "file"; read?: boolean;
}

export const chatThreads: ChatThread[] = [
  { id: "C1", name: "Rustam Abdullayev", type: "private", role: "Math teacher", online: true, unread: 2, last: "7A scored brilliantly on the quiz 🔥", time: "09:14", hue: 210 },
  { id: "C2", name: "Class 7A — Parents", type: "group", role: "26 members", online: true, unread: 5, last: "Malika R.: Thank you for the update!", time: "08:52", hue: 150 },
  { id: "C3", name: "Dilbar Xusanova", type: "private", role: "English teacher", online: true, unread: 0, last: "I'll send the essay rubric today", time: "Yesterday", hue: 40 },
  { id: "C4", name: "Ravshan Karimov", type: "private", role: "Parent of Aziz · 7A", online: false, unread: 1, last: "Is Aziz staying for the olympiad club?", time: "Yesterday", hue: 280 },
  { id: "C5", name: "Teachers' Lounge", type: "group", role: "34 members", online: true, unread: 0, last: "Bobur Q.: Who has the gym key? 😅", time: "Oct 13", hue: 0 },
  { id: "C6", name: "Finance Office", type: "private", role: "Department", online: false, unread: 0, last: "October collection report attached", time: "Oct 12", hue: 180 },
];

export const chatMessages: Record<string, ChatMsg[]> = {
  C1: [
    { from: "them", text: "Good morning! Finished grading the algebra quiz for 7A.", time: "08:58" },
    { from: "them", text: "7A scored brilliantly on the quiz 🔥 Class average 4.6 — up from 4.1.", time: "09:14" },
    { from: "me", text: "Fantastic, Rustam! Please flag anyone below 3.0 for the support plan.", time: "09:20", read: true },
    { from: "them", text: "Only Jasur T. — I've already booked him for Friday's consultation.", time: "09:21", kind: "text" },
  ],
  C2: [
    { from: "them", text: "Reminder: parent–teacher conference this Saturday 09:00–13:00.", time: "08:30" },
    { from: "them", text: "Malika R.: Thank you for the update!", time: "08:52" },
  ],
  C4: [
    { from: "them", text: "Is Aziz staying for the olympiad club?", time: "Yesterday" },
  ],
};

export const activity = [
  { icon: "grade", text: "Rustam Abdullayev graded 21 quizzes in 7A Mathematics", time: "12 min ago" },
  { icon: "payment", text: "Payment of 1,500,000 so'm received from Aziz Karimov (Click)", time: "41 min ago" },
  { icon: "alert", text: "Attendance of Farrukh Ergashev (8A) dropped below 80%", time: "1h ago" },
  { icon: "hw", text: "O'ktam Safarov assigned “Python loops — 5 exercises” to 10A", time: "2h ago" },
  { icon: "user", text: "New student Rena Fatxullayeva enrolled in 7A", time: "3h ago" },
  { icon: "doc", text: "Medical record uploaded for Kamola Sharipova (5A)", time: "5h ago" },
  { icon: "leave", text: "Bobur Qodirov requested leave Oct 20–22 (family)", time: "Yesterday" },
  { icon: "ai", text: "AI Studio generated a remedial plan for 3 at-risk students", time: "Yesterday" },
];

export const aiRecommendations = [
  { title: "Run an intervention for 8A Mathematics", body: "Class average fell 0.3 this term and 4 students are below 2.8. Schedule 2 remedial sessions and pair them with 11A mentors.", impact: "High impact", effort: "2h setup", tag: "Grades" },
  { title: "Call guardians of 3 chronically absent students", body: "Farrukh E., Jasur T. and Timur G. have 20+ unexcused absences combined. Early contact cuts dropout risk by ~40%.", impact: "High impact", effort: "45 min", tag: "Attendance" },
  { title: "Shift fee reminders to Tuesday mornings", body: "Payments sent Tue 09:00 settle 23% faster than weekend reminders, per your last 6 months of Click/Payme data.", impact: "Medium impact", effort: "Automated", tag: "Finance" },
  { title: "Celebrate Dilnoza R. at Monday's assembly", body: "98/100 in the olympiad school round — public recognition correlates with +0.2 average grade in peers.", impact: "Medium impact", effort: "10 min", tag: "Culture" },
];

/* ---------------- schedule week grid ---------------- */

export const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const periods = ["08:00", "09:00", "10:10", "11:10", "12:30", "13:30", "14:30"];

export interface SchedBlock { id: string; klass: string; subject: string; teacher: string; room: string; color: string; }

// [dayIndex, periodIndex, block]
export const scheduleSeed: [number, number, SchedBlock][] = [
  [0, 0, { id: "S1", klass: "7A", subject: "Math", teacher: "Rustam A.", room: "108", color: "var(--color-lake-500)" }],
  [0, 1, { id: "S2", klass: "9A", subject: "Physics", teacher: "Sherzod T.", room: "204", color: "var(--color-coral-500)" }],
  [0, 2, { id: "S3", klass: "8A", subject: "IT & CS", teacher: "O'ktam S.", room: "Lab 2", color: "var(--color-pine-500)" }],
  [0, 3, { id: "S4", klass: "6A", subject: "English", teacher: "Dilbar X.", room: "105", color: "var(--color-gold-500)" }],
  [0, 4, { id: "S5", klass: "11A", subject: "Chemistry", teacher: "Nilufar O.", room: "Lab 1", color: "#8b5cf6" }],
  [1, 0, { id: "S6", klass: "10A", subject: "Math", teacher: "Rustam A.", room: "208", color: "var(--color-lake-500)" }],
  [1, 2, { id: "S7", klass: "5B", subject: "Biology", teacher: "Zilola M.", room: "102", color: "#0d9488" }],
  [1, 3, { id: "S8", klass: "7B", subject: "History", teacher: "Akmal R.", room: "109", color: "#b45309" }],
  [1, 5, { id: "S9", klass: "9B", subject: "Physics", teacher: "Sherzod T.", room: "205", color: "var(--color-coral-500)" }],
  [2, 1, { id: "S10", klass: "8B", subject: "Chemistry", teacher: "Nilufar O.", room: "Lab 1", color: "#8b5cf6" }],
  [2, 2, { id: "S11", klass: "6B", subject: "English", teacher: "Dilbar X.", room: "106", color: "var(--color-gold-500)" }],
  [2, 4, { id: "S12", klass: "11A", subject: "History", teacher: "Akmal R.", room: "210", color: "#b45309" }],
  [3, 0, { id: "S13", klass: "5A", subject: "Literature", teacher: "Gulchehra N.", room: "101", color: "#be185d" }],
  [3, 2, { id: "S14", klass: "9A", subject: "IT & CS", teacher: "O'ktam S.", room: "Lab 2", color: "var(--color-pine-500)" }],
  [3, 4, { id: "S15", klass: "7A", subject: "Geography", teacher: "Shahnoza Y.", room: "108", color: "#0d9488" }],
  [4, 1, { id: "S16", klass: "10A", subject: "Physics", teacher: "Sherzod T.", room: "208", color: "var(--color-coral-500)" }],
  [4, 3, { id: "S17", klass: "8A", subject: "PE", teacher: "Bobur Q.", room: "Gym", color: "#65a30d" }],
  [4, 5, { id: "S18", klass: "6A", subject: "Math", teacher: "Rustam A.", room: "105", color: "var(--color-lake-500)" }],
  [5, 0, { id: "S19", klass: "11A", subject: "Math", teacher: "Rustam A.", room: "210", color: "var(--color-lake-500)" }],
  [5, 2, { id: "S20", klass: "7B", subject: "IT & CS", teacher: "O'ktam S.", room: "Lab 2", color: "var(--color-pine-500)" }],
];

/* ---------------- exams ---------------- */

export const exams = [
  { id: "E1", subject: "Mathematics", klass: "7A", date: "Oct 22", time: "09:00", room: "108", duration: "90 min", invigilator: "Rustam Abdullayev", seats: 26, status: "upcoming" },
  { id: "E2", subject: "Physics", klass: "9A", date: "Oct 22", time: "11:10", room: "204", duration: "90 min", invigilator: "Sherzod Toshmatov", seats: 24, status: "upcoming" },
  { id: "E3", subject: "English", klass: "6A", date: "Oct 23", time: "09:00", room: "105", duration: "60 min", invigilator: "Dilbar Xusanova", seats: 25, status: "upcoming" },
  { id: "E4", subject: "Chemistry midterm", klass: "11A", date: "Oct 14", time: "09:00", room: "Lab 1", duration: "120 min", invigilator: "Nilufar Ortiqova", seats: 21, status: "graded" },
  { id: "E5", subject: "IT & CS quiz", klass: "10A", date: "Oct 13", time: "10:10", room: "Lab 2", duration: "45 min", invigilator: "O'ktam Safarov", seats: 22, status: "graded" },
];

export const examDistribution = [1, 2, 4, 7, 12, 18, 24, 21, 14, 6]; // scores 1..10 bucket counts

/* ---------------- notifications ---------------- */

export const notifications = [
  { id: "N1", title: "3 homework sets await grading", sub: "Mathematics 7A · Python 10A · Essay 6A", time: "10 min ago", tone: "gold" },
  { id: "N2", title: "Attendance alert — 8A", sub: "Farrukh Ergashev absent 3 days in a row", time: "1h ago", tone: "coral" },
  { id: "N3", title: "Payment received", sub: "1,500,000 so'm · Aziz Karimov · Click", time: "41 min ago", tone: "pine" },
  { id: "N4", title: "Leave request pending", sub: "Bobur Qodirov · Oct 20–22", time: "2h ago", tone: "lake" },
];

/* ---------------- reports catalogue ---------------- */

export const reportCatalog = [
  { id: "R1", name: "Attendance report", desc: "Daily / weekly / monthly presence with class and student drill-down.", icon: "attendance", formats: ["PDF", "Excel", "CSV"] },
  { id: "R2", name: "Financial report", desc: "Revenue, arrears, method split and forecast for any date range.", icon: "finance", formats: ["PDF", "Excel", "CSV"] },
  { id: "R3", name: "Grade report", desc: "Gradebook averages, distributions and at-risk cut-offs per class.", icon: "grades", formats: ["PDF", "Excel", "CSV"] },
  { id: "R4", name: "Teacher report", desc: "Load, ratings, leave balance and class outcomes per teacher.", icon: "teacher", formats: ["PDF", "Excel"] },
  { id: "R5", name: "Student report", desc: "Full learner profile: attendance, grades, fees, behavior, notes.", icon: "student", formats: ["PDF", "Excel"] },
  { id: "R6", name: "Custom builder", desc: "Pick any module, metrics and date range — export or schedule by email.", icon: "custom", formats: ["PDF", "Excel", "CSV"] },
];

/* ---------------- misc helpers data ---------------- */

export const currentUser = {
  name: "Feruza Karimova",
  role: "Principal · Maktab-42, Tashkent",
  initials: "FK",
};

export const riskStudents = () =>
  [...students].filter((s) => s.risk >= 30).sort((a, b) => b.risk - a.risk);

export const topStudents = () =>
  [...students].sort((a, b) => b.gpa - a.gpa).slice(0, 5);

export const unreadMessages = () => chatThreads.reduce((n, t) => n + t.unread, 0);
export const unreadAnnouncements = () => announcements.filter((a) => a.unread).length;
export const overduePayments = () => payments.filter((p) => p.status === "overdue");
export const needsGrading = () => homeworks.filter((h) => h.status === "grading");
