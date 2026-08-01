"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BarChart3,
  Bell,
  BookOpenCheck,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageCircle,
  PanelLeftClose,
  PanelLeftOpen,
  PenLine,
  Plus,
  Presentation,
  School,
  Search,
  Settings,
  Sparkles,
  User,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  students,
  teachers,
  chatThreads,
  announcements,
  notifications,
} from "@/data/mock";
import { Avatar, Badge, Dot, Kbd, useToast } from "./ui";
import { useAuth } from "@/lib/auth-client";
import type { AuthUser } from "@/lib/auth-client";

/* ---------------- nav config ---------------- */

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
  featured?: boolean;
  roles?: AuthUser["role"][];
}
interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
}

const chatUnread = chatThreads.reduce((n, t) => n + t.unread, 0);
const annUnread = announcements.filter((a) => a.unread).length;

const nav: NavGroup[] = [
  {
    id: "overview",
    label: "Overview",
    items: [
      { href: "/", label: "Dashboard", icon: LayoutDashboard },
      { href: "/profile", label: "Profile", icon: User },
      { href: "/ai", label: "AI Studio", icon: Sparkles, featured: true },
    ],
  },
  {
    id: "academics",
    label: "Academics",
    items: [
      { href: "/students", label: "Students", icon: Users, roles: ["owner", "manager", "teacher"] },
      { href: "/teachers", label: "Teachers", icon: Presentation, roles: ["owner", "manager"] },
      { href: "/classes", label: "Classes", icon: School, roles: ["owner", "manager"] },
      { href: "/schedule", label: "Schedule", icon: CalendarDays },
      { href: "/attendance", label: "Attendance", icon: ClipboardCheck },
    ],
  },
  {
    id: "learning",
    label: "Learning",
    items: [
      { href: "/homework", label: "Homework", icon: BookOpenCheck },
      { href: "/grades", label: "Grades", icon: Award },
      { href: "/exams", label: "Exams", icon: PenLine },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    items: [
      { href: "/payments", label: "Payments", icon: Wallet, roles: ["owner", "manager"] },
      { href: "/reports", label: "Reports", icon: BarChart3, roles: ["owner", "manager", "teacher"] },
    ],
  },
  {
    id: "comms",
    label: "Communication",
    items: [
      {
        href: "/announcements",
        label: "Announcements",
        icon: Megaphone,
        badge: annUnread,
      },
      { href: "/chat", label: "Chat", icon: MessageCircle, badge: chatUnread },
    ],
  },
];

const roleLabel: Record<string, string> = {
  owner: "Owner",
  manager: "Manager",
  teacher: "Teacher",
  student: "Student",
};

function navItemsFor(role: AuthUser["role"]) {
  return nav
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => !i.roles || i.roles.includes(role)),
    }))
    .filter((g) => g.items.length > 0);
}

/* ---------------- Sidebar ---------------- */

function Sidebar({
  collapsed,
  mobileOpen,
  onClose,
  user,
  onLogout,
}: {
  collapsed: boolean;
  mobileOpen: boolean;
  onClose: () => void;
  user: AuthUser;
  onLogout: () => void;
}) {
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = useState<string[]>(nav.map((g) => g.id));

  const visibleNav = useMemo(() => navItemsFor(user.role), [user.role]);

  const toggleGroup = (id: string) =>
    setOpenGroups((g) =>
      g.includes(id) ? g.filter((x) => x !== id) : [...g, id],
    );

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-pine-950/50 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`chalk-bg fixed top-0 bottom-0 left-0 z-50 flex flex-col text-pine-100 transition-all duration-300 ease-out max-lg:transform ${
          collapsed ? "w-[78px]" : "w-[252px]"
        } ${mobileOpen ? "translate-x-0" : "max-lg:-translate-x-full"}`}
      >
        <div
          className={`flex h-16 items-center gap-3 border-b border-white/8 px-4 ${collapsed ? "justify-center px-2" : ""}`}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold-400 text-pine-950 shadow-[0_4px_14px_-4px_rgb(247_155_17/0.8)] transition-transform duration-300 hover:rotate-6 hover:scale-105">
            <GraduationCap size={19} strokeWidth={2.4} />
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <p className="font-display text-[16px] leading-tight font-extrabold tracking-tight text-white">
                Maktab OS
              </p>
              <p className="font-mono text-[9px] tracking-[0.16em] text-pine-300 uppercase">
                School command center
              </p>
            </div>
          )}
          <button
            onClick={onClose}
            className="ml-auto rounded-lg p-1.5 text-pine-300 hover:bg-white/10 lg:hidden"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-4">
          {visibleNav.map((group) => {
            const open = openGroups.includes(group.id) || collapsed;
            return (
              <div key={group.id} className="mb-1.5">
                {collapsed ? (
                  <div className="mx-auto my-2 h-px w-8 bg-white/12" />
                ) : (
                  <button
                    onClick={() => toggleGroup(group.id)}
                    className="group flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left"
                  >
                    <span className="font-mono text-[9.5px] font-bold tracking-[0.16em] text-pine-400 uppercase transition-colors group-hover:text-pine-200">
                      {group.label}
                    </span>
                    <ChevronDown
                      size={12}
                      className={`text-pine-400 transition-transform duration-300 ${open ? "" : "-rotate-90"}`}
                    />
                  </button>
                )}
                <div
                  className={`${open || collapsed ? "" : "hidden"} space-y-0.5`}
                >
                  {group.items.map((item) => {
                    const active = pathname === item.href;
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        title={collapsed ? item.label : undefined}
                        onClick={() => onClose()}
                        className={`group relative flex items-center rounded-xl py-2 pr-2 transition-all duration-200 ${
                          collapsed ? "justify-center px-0" : "gap-2.5 px-2.5"
                        } ${
                          active
                            ? "bg-white/12 text-white"
                            : "text-pine-200/80 hover:bg-white/7 hover:text-white hover:translate-x-0.5"
                        }`}
                      >
                        <span
                          className={`absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-full bg-gold-400 transition-all duration-300 ${
                            active
                              ? "opacity-100 scale-y-100"
                              : "scale-y-0 opacity-0 group-hover:scale-y-50 group-hover:opacity-40"
                          }`}
                        />
                        <Icon
                          size={17}
                          strokeWidth={2.2}
                          className={`shrink-0 transition-all duration-200 ${
                            active
                              ? "text-gold-400"
                              : "group-hover:scale-110 group-hover:text-gold-300"
                          } ${item.featured && !active ? "text-gold-300" : ""}`}
                        />
                        {!collapsed && (
                          <>
                            <span className="flex-1 text-[13px] font-semibold truncate">
                              {item.label}
                            </span>
                            {item.featured && (
                              <span className="gold-dot rounded-full bg-gold-400/90 px-1.5 py-[1px] font-mono text-[8.5px] font-extrabold text-pine-950">
                                AI
                              </span>
                            )}
                            {item.badge ? (
                              <span className="rounded-full bg-coral-500 px-1.5 py-[1px] font-mono text-[9px] font-bold text-white">
                                {item.badge}
                              </span>
                            ) : null}
                          </>
                        )}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div
          className={`border-t border-white/8 p-3 ${collapsed ? "px-1.5" : ""}`}
        >
          <div
            className={`flex items-center rounded-xl p-1.5 transition-colors hover:bg-white/7 ${collapsed ? "justify-center" : "gap-2.5"}`}
          >
            <Avatar name={user.name} size={34} online />
            {!collapsed && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-bold text-white">
                    {user.name}
                  </p>
                  <p className="truncate text-[10px] text-pine-300">
                    {roleLabel[user.role]}
                  </p>
                </div>
                <button
                  onClick={onLogout}
                  title="Sign out"
                  className="rounded-lg p-1.5 text-pine-300 transition-all hover:bg-coral-500/20 hover:text-coral-300"
                >
                  <LogOut size={15} />
                </button>
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

/* ---------------- Topbar ---------------- */

function GlobalSearch({ role }: { role: AuthUser["role"] }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return null;
    return {
      students: students
        .filter(
          (x) =>
            x.name.toLowerCase().includes(s) ||
            x.id.toLowerCase().includes(s) ||
            x.grade.toLowerCase().includes(s),
        )
        .slice(0, 4),
      teachers: teachers
        .filter(
          (x) =>
            x.name.toLowerCase().includes(s) ||
            x.subject.toLowerCase().includes(s),
        )
        .slice(0, 3),
      pages: navItemsFor(role)
        .flatMap((g) => g.items)
        .filter((p) => p.label.toLowerCase().includes(s))
        .slice(0, 4),
    };
  }, [q, role]);

  const go = (href: string) => {
    setOpen(false);
    setQ("");
    router.push(href);
  };

  return (
    <div className="relative w-full max-w-md">
      <Search
        size={15}
        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink/35"
      />
      <input
        ref={inputRef}
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 160)}
        placeholder="Search students, teachers, pages…"
        className="h-9.5 w-full rounded-xl border border-line bg-white pr-16 pl-9.5 text-[13px] text-ink placeholder:text-ink/35 transition-all duration-200 outline-none focus:border-pine-400 focus:ring-4 focus:ring-pine-100"
      />
      <span className="absolute top-1/2 right-2.5 hidden -translate-y-1/2 items-center gap-0.5 sm:flex">
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </span>
      {open && results && (
        <div className="anim-pop absolute top-11 right-0 left-0 z-50 overflow-hidden rounded-xl border border-line bg-white shadow-lift">
          {results.students.length +
            results.teachers.length +
            results.pages.length ===
          0 ? (
            <p className="px-4 py-5 text-center text-xs text-ink/45">
              No matches for "{q}"
            </p>
          ) : (
            <div className="max-h-80 overflow-y-auto p-1.5">
              {results.pages.map((p) => (
                <button
                  key={p.href}
                  onMouseDown={() => go(p.href)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-semibold text-ink/75 transition-colors hover:bg-pine-50 hover:text-pine-900"
                >
                  <p.icon size={15} className="text-pine-600" /> {p.label}
                </button>
              ))}
              {results.students.map((s) => (
                <button
                  key={s.id}
                  onMouseDown={() => go("/students")}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-pine-50"
                >
                  <Avatar name={s.name} size={26} />
                  <span className="text-[13px] font-semibold text-ink/80">
                    {s.name}
                  </span>
                  <Badge tone="gray">{s.grade}</Badge>
                  <span className="ml-auto font-mono text-[10px] text-ink/40">
                    {s.id}
                  </span>
                </button>
              ))}
              {results.teachers.map((t) => (
                <button
                  key={t.id}
                  onMouseDown={() => go("/teachers")}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-pine-50"
                >
                  <Avatar name={t.name} size={26} />
                  <span className="text-[13px] font-semibold text-ink/80">
                    {t.name}
                  </span>
                  <span className="ml-auto text-[11px] text-ink/40">
                    {t.subject}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const toneMap: Record<string, string> = {
  gold: "bg-gold-100 text-gold-700",
  coral: "bg-coral-100 text-coral-600",
  pine: "bg-pine-100 text-pine-700",
  lake: "bg-lake-100 text-lake-700",
};

const pageMeta: Record<string, { title: string; sub: string }> = {
  "/": { title: "Dashboard", sub: "Your school at a glance" },
  "/profile": { title: "Profile", sub: "Your account & access" },
  "/ai": { title: "AI Studio", sub: "Your copilot for the whole school" },
  "/students": { title: "Students", sub: "Directory & profiles" },
  "/teachers": { title: "Teachers", sub: "Faculty & performance" },
  "/classes": { title: "Classes", sub: "Sections & capacity" },
  "/schedule": { title: "Schedule", sub: "Weekly timetable" },
  "/attendance": { title: "Attendance", sub: "Mark & monitor" },
  "/homework": { title: "Homework", sub: "Assignments & grading" },
  "/grades": { title: "Grades", sub: "Gradebook & analytics" },
  "/exams": { title: "Exams", sub: "Schedule & results" },
  "/payments": { title: "Payments", sub: "Finance & invoices" },
  "/announcements": { title: "Announcements", sub: "School-wide feed" },
  "/chat": { title: "Chat", sub: "Messages & groups" },
  "/reports": { title: "Reports", sub: "Export anything" },
};

function Topbar({ onMenu, user }: { onMenu: () => void; user: AuthUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);

  const meta = pageMeta[pathname] ?? { title: "Maktab OS", sub: "" };

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/85 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <button
          onClick={onMenu}
          className="rounded-lg p-2 text-ink/60 transition-colors hover:bg-ink/6 hover:text-ink lg:hidden"
        >
          <Menu size={18} />
        </button>

        <div className="hidden min-w-44 md:block">
          <p className="font-display text-[15px] leading-tight font-extrabold tracking-tight text-ink">
            {meta.title}
          </p>
          <p className="text-[11px] text-ink/45">{meta.sub}</p>
        </div>

        <div className="ml-auto flex flex-1 justify-end gap-2 sm:gap-2.5">
          <div className="hidden flex-1 max-w-md sm:block">
            <GlobalSearch role={user.role} />
          </div>

          <div className="relative">
            <button
              onClick={() => setQuickOpen((o) => !o)}
              className="flex h-9.5 items-center gap-1.5 rounded-xl bg-pine-900 px-3 text-[12.5px] font-bold text-white shadow-sm transition-all duration-200 hover:bg-pine-700 hover:shadow active:scale-95"
            >
              <Plus size={15} strokeWidth={2.6} />
              <span className="hidden md:inline">New</span>
            </button>
            {quickOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setQuickOpen(false)}
                />
                <div className="anim-pop absolute right-0 z-50 mt-2 w-52 rounded-xl border border-line bg-white p-1.5 shadow-lift">
                  {[
                    { label: "Student", icon: Users, href: "/students" },
                    {
                      label: "Announcement",
                      icon: Megaphone,
                      href: "/announcements",
                    },
                    {
                      label: "Homework",
                      icon: BookOpenCheck,
                      href: "/homework",
                    },
                    ...(user.role === "manager" || user.role === "owner"
                      ? [{ label: "Invoice", icon: Wallet, href: "/payments" }]
                      : []),
                    { label: "AI prompt", icon: Sparkles, href: "/ai" },
                  ].map((a) => (
                    <button
                      key={a.label}
                      onClick={() => {
                        setQuickOpen(false);
                        router.push(a.href);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold text-ink/75 transition-all hover:translate-x-0.5 hover:bg-pine-50 hover:text-pine-900"
                    >
                      <a.icon size={15} className="text-pine-600" /> {a.label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setNotifOpen((o) => !o)}
              className="relative flex h-9.5 w-9.5 items-center justify-center rounded-xl border border-line bg-white text-ink/60 transition-all duration-200 hover:border-pine-300 hover:text-pine-800 active:scale-95"
            >
              <Bell size={16} />
              <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-coral-500 px-1 font-mono text-[9px] font-bold text-white">
                {notifications.length}
              </span>
            </button>
            {notifOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setNotifOpen(false)}
                />
                <div className="anim-pop absolute right-0 z-50 mt-2 w-80 rounded-xl border border-line bg-white shadow-lift">
                  <div className="flex items-center justify-between border-b border-line px-4 py-3">
                    <p className="font-display text-sm font-extrabold text-ink">
                      Notifications
                    </p>
                    <button
                      onClick={() => {
                        setNotifOpen(false);
                        toast({ title: "All caught up", tone: "success" });
                      }}
                      className="text-[11px] font-bold text-lake-600 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto p-1.5">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => setNotifOpen(false)}
                        className="flex w-full items-start gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors hover:bg-pine-50"
                      >
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${toneMap[n.tone]}`}
                        >
                          <Bell size={13} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[12.5px] leading-snug font-bold text-ink">
                            {n.title}
                          </span>
                          <span className="mt-0.5 block text-[11px] leading-snug text-ink/55">
                            {n.sub}
                          </span>
                          <span className="mt-0.5 block font-mono text-[9.5px] text-ink/35">
                            {n.time}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            onClick={() => router.push("/ai")}
            className="flex h-9.5 items-center gap-1.5 rounded-xl bg-gold-400 px-3 text-[12.5px] font-extrabold text-pine-950 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-gold-300 hover:shadow-[0_8px_20px_-8px_rgb(247_155_17/0.9)] active:scale-95"
          >
            <Sparkles size={14} strokeWidth={2.5} />
            <span className="hidden md:inline">Ask AI</span>
          </button>

          <button
            onClick={() => router.push("/profile")}
            className="hidden transition-transform hover:scale-105 sm:block"
            title={`${user.name} · ${roleLabel[user.role]} · open profile`}
          >
            <Avatar name={user.name} size={36} online />
          </button>
        </div>
      </div>
    </header>
  );
}

/* ---------------- Shell ---------------- */

export default function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  // Loading state while checking session
  if (loading) {
    return (
      <div className="chalk-bg flex min-h-screen flex-col items-center justify-center gap-4">
        <span className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-gold-400 text-pine-950 shadow-[0_10px_40px_-8px_rgb(247_155_17/0.7)]">
          <GraduationCap size={28} strokeWidth={2.4} />
        </span>
        <div className="text-center">
          <p className="font-display text-lg font-extrabold text-white">
            Maktab OS
          </p>
          <p className="font-mono text-[10px] tracking-[0.2em] text-pine-300 uppercase">
            Checking session…
          </p>
        </div>
      </div>
    );
  }

  // If no user, show blank while redirecting
  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <div className="min-h-screen">
      <Sidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        user={user}
        onLogout={handleLogout}
      />

      <button
        onClick={() => setCollapsed((c) => !c)}
        className={`fixed top-[72px] z-50 hidden h-7 w-7 items-center justify-center rounded-full border border-line bg-white text-ink/50 shadow-sm transition-all duration-300 hover:border-pine-400 hover:text-pine-800 hover:shadow lg:flex ${
          collapsed ? "left-[65px]" : "left-[239px]"
        }`}
        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {collapsed ? <PanelLeftOpen size={13} /> : <PanelLeftClose size={13} />}
      </button>

      <div
        className={`transition-all duration-300 ease-out ${collapsed ? "lg:pl-[78px]" : "lg:pl-[252px]"}`}
      >
        <Topbar onMenu={() => setMobileOpen(true)} user={user} />
        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:py-7">
          {children}
        </main>
        <footer className="px-6 pb-6 text-center font-mono text-[10px] text-ink/30">
          MAKTAB OS · Maktab-42, Tashkent · {new Date().getFullYear()} · signed
          in as {roleLabel[user.role]}
        </footer>
      </div>
    </div>
  );
}
