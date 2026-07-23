"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, CheckCircle2, Command, GraduationCap, Menu, MessageCircle, PanelLeftClose, PanelLeftOpen, Plus, Search, Sparkles, User, X } from "lucide-react";
import { navigation, navigationGroups } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { Dropdown, DropdownItem, DropdownSeparator } from "@/components/ui/dropdown";

function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/35 px-4 pt-20 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: -16, scale: 0.98 }}
            animate={{ y: 0, scale: 1 }}
            exit={{ y: -16, scale: 0.98 }}
            className="w-full max-w-2xl overflow-hidden rounded-xl2 border border-white/70 bg-white shadow-soft"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-border px-4 py-3">
              <Search className="h-5 w-5 text-muted" />
              <input autoFocus className="focus-ring h-10 flex-1 text-sm outline-none" placeholder="Search students, payments, classes, reports or ask AI..." />
              <button onClick={onClose} className="rounded-xl p-2 transition hover:bg-slate-100" aria-label="Close command palette">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-2 p-3">
              {["Open student profile: Aisha Karimova", "Generate weekly attendance report", "Create overdue payment reminders", "Draft announcement for Grade 8A"].map((item, index) => (
                <button key={item} className="flex items-center justify-between rounded-xl px-3 py-3 text-left text-sm transition hover:bg-slate-50">
                  <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-primary" />{item}</span>
                  <Badge tone={index > 0 ? "ai" : "neutral"}>{index > 0 ? "AI" : "Result"}</Badge>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function NotificationsDropdown({ children }: { children: React.ReactNode }) {
  const notifications = [
    { id: 1, title: "3 new overdue invoices", desc: "Parents need payment reminders", time: "5 min ago", unread: true },
    { id: 2, title: "Attendance drop in Grade 8A", desc: "Down 8% from last week", time: "1 hour ago", unread: true },
    { id: 3, title: "AI report ready", desc: "Student risk analysis published", time: "3 hours ago", unread: false },
    { id: 4, title: "System maintenance", desc: "Scheduled for tonight 2 AM", time: "1 day ago", unread: false }
  ];

  return (
    <Dropdown
      align="right"
      trigger={children}
      className="w-80"
    >
      <div className="max-h-96 overflow-y-auto">
        {notifications.map((n) => (
          <div key={n.id} className={cn("rounded-lg p-3 text-sm transition hover:bg-slate-50", n.unread ? "bg-blue-50/50" : "")}>
            <div className="flex items-start gap-3">
              <div className={cn("mt-0.5 h-2 w-2 rounded-full", n.unread ? "bg-primary" : "bg-slate-300")} />
              <div className="flex-1">
                <p className="font-medium">{n.title}</p>
                <p className="mt-0.5 text-xs text-muted">{n.desc}</p>
                <p className="mt-1 text-xs text-muted">{n.time}</p>
              </div>
              {n.unread ? <Badge tone="blue">New</Badge> : null}
            </div>
          </div>
        ))}
      </div>
      <DropdownSeparator />
      <DropdownItem onClick={() => {}}>View all notifications</DropdownItem>
    </Dropdown>
  );
}

function ProfileDropdown({ children }: { children: React.ReactNode }) {
  return (
    <Dropdown align="right" trigger={children}>
      <DropdownItem icon={User}>Profile</DropdownItem>
      <DropdownItem icon={User}>Account settings</DropdownItem>
      <DropdownSeparator />
      <DropdownItem icon={Bell}>Notification rules</DropdownItem>
      <DropdownItem icon={Command}>Keyboard shortcuts</DropdownItem>
      <DropdownSeparator />
      <DropdownItem icon={User} destructive>Logout</DropdownItem>
    </Dropdown>
  );
}

function MessagesDropdown({ children }: { children: React.ReactNode }) {
  const messages = [
    { id: 1, name: "Grade 8A Parents", msg: "Can we confirm tomorrow's exam?", time: "09:42", unread: true },
    { id: 2, name: "Kamila Rakhimova", msg: "Schedule update for next week", time: "08:30", unread: false },
    { id: 3, name: "Finance Office", msg: "Payment reconciliation complete", time: "Yesterday", unread: true }
  ];

  return (
    <Dropdown align="right" trigger={children} className="w-72">
      <div className="max-h-80 overflow-y-auto">
        {messages.map((m) => (
          <div key={m.id} className={cn("rounded-lg p-3 text-sm transition hover:bg-slate-50", m.unread ? "bg-blue-50/50" : "")}>
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-xs font-semibold">
                {m.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
              </div>
              <div className="flex-1">
                <p className="font-medium">{m.name}</p>
                <p className="mt-0.5 text-xs text-muted line-clamp-1">{m.msg}</p>
                <p className="mt-1 text-xs text-muted">{m.time}</p>
              </div>
              {m.unread ? <div className="mt-1 h-2 w-2 rounded-full bg-primary" /> : null}
            </div>
          </div>
        ))}
      </div>
      <DropdownSeparator />
      <DropdownItem onClick={() => {}}>Open messages</DropdownItem>
    </Dropdown>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const active = useMemo(() => navigation.find((item) => pathname.startsWith(item.href))?.title ?? "Dashboard", [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-screen">
      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex flex-col border-r border-border/90 bg-white/95 shadow-[12px_0_35px_rgba(15,23,42,0.035)] backdrop-blur-xl transition-all duration-300 lg:sticky",
          collapsed ? "w-[76px]" : "w-[268px]",
          mobileNav ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-16 items-center gap-3 border-b border-border px-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">AcademyOS</p>
              <p className="truncate text-xs text-muted">Premium School ERP</p>
            </div>
          ) : null}
        </div>
        <nav className="flex-1 space-y-4 overflow-y-auto p-3">
          {navigationGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              {!collapsed ? <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{group.title}</p> : null}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const selected = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "group relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-ink",
                        selected && "bg-slate-950 text-white shadow-sm hover:bg-slate-950 hover:text-white"
                      )}
                      title={collapsed ? item.title : undefined}
                    >
                      {selected && !collapsed ? <span className="absolute -left-3 h-5 w-1 rounded-r-full bg-primary" /> : null}
                      <Icon className={cn("h-4 w-4 shrink-0", selected && "text-white")} />
                      {!collapsed ? <span className="truncate">{item.title}</span> : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="border-t border-border p-3">
          <button
            onClick={() => setCollapsed((value) => !value)}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-border bg-white text-sm font-medium shadow-sm hover:bg-slate-50"
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            {!collapsed ? "Collapse" : null}
          </button>
        </div>
      </aside>
      {mobileNav ? <button className="fixed inset-0 z-30 bg-slate-950/20 lg:hidden" onClick={() => setMobileNav(false)} /> : null}

      <section className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-border/90 bg-white/86 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 lg:px-6">
            <button className="rounded-xl border border-border p-2 lg:hidden" onClick={() => setMobileNav(true)} aria-label="Open navigation">
              <Menu className="h-4 w-4" />
            </button>
            <div className="hidden min-w-0 text-sm text-muted md:block">
              Workspace <span className="mx-2">/</span> <span className="font-medium text-ink">{active}</span>
            </div>
            <button
              onClick={() => setCommandOpen(true)}
              className="focus-ring ml-auto flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-border bg-slate-50/90 px-3 text-left text-sm text-muted shadow-inner md:max-w-md"
            >
              <Search className="h-4 w-4" />
              <span className="truncate">Search or ask AI</span>
              <span className="ml-auto hidden items-center gap-1 rounded-md border border-border bg-white px-1.5 py-0.5 text-xs md:flex">
                <Command className="h-3 w-3" /> K
              </span>
            </button>
            <button onClick={() => alert("Quick action feature coming soon")} className="rounded-xl border border-border bg-white p-2 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50" aria-label="Create quick action"><Plus className="h-4 w-4" /></button>
            <NotificationsDropdown>
              <button className="relative rounded-xl border border-border bg-white p-2 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50" aria-label="Open notifications">
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-danger ring-2 ring-white" />
                <Bell className="h-4 w-4" />
              </button>
            </NotificationsDropdown>
            <MessagesDropdown>
              <button className="relative rounded-xl border border-border bg-white p-2 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50" aria-label="Open messages">
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-white" />
                <MessageCircle className="h-4 w-4" />
              </button>
            </MessagesDropdown>
            <ProfileDropdown>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-sm font-semibold text-white shadow-sm cursor-pointer hover:bg-slate-800 transition">
                BS
              </div>
            </ProfileDropdown>
          </div>
        </header>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-[1680px] p-4 lg:p-6">
          {children}
        </motion.div>
      </section>
      <Link href="/ai" className="fixed bottom-5 right-5 z-30 flex h-14 items-center gap-3 rounded-full bg-slate-950 px-5 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-1 hover:bg-slate-900">
        <Sparkles className="h-5 w-5 text-violet-300" />
        AI Assistant
      </Link>
    </div>
  );
}
