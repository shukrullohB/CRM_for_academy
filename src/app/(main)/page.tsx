"use client";
import { GraduationCap, Presentation, School, BookOpenCheck } from "lucide-react";
import {
  AIRecs, ActivityTimeline, AtRisk, AttendanceToday, BriefingBar, CalendarWidget,
  LatestPayments, PerformanceAnalytics, QuickActions, RecentChat, RecentGrades,
  RevenueAnalytics, TopStudents, UnreadAnnouncements, UpcomingHomework, TodaySchedule,
} from "@/components/widgets";
import StudentDashboard from "@/components/StudentDashboard";
import { Reveal, Stat } from "@/components/ui";
import { useAuth } from "@/lib/auth-client";
import { attendanceWeek, classes, teachers, todayLessons } from "@/data/mock";

export default function DashboardPage() {
  const { user } = useAuth();
  const totalStudents = classes.reduce((n, c) => n + c.count, 0);
  const week = attendanceWeek[attendanceWeek.length - 1];
  const todayTotal = week.present + week.absent + week.late + week.excused;

  if (user?.role === "student") return <StudentDashboard />;
  if (user?.role === "owner" || user?.role === "manager") {
    return (
      <div className="space-y-5">
        <BriefingBar />
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <Reveal delay={0}><Stat label="Students enrolled" value={totalStudents} icon={GraduationCap} tone="pine" delta="2.1%" up hint="Across 12 sections" onClick={() => {}} /></Reveal>
          <Reveal delay={60}><Stat label="Teachers on staff" value={teachers.length} icon={Presentation} tone="lake" delta="1" up hint="10 subject faculty" onClick={() => {}} /></Reveal>
          <Reveal delay={120}><Stat label="Classes today" value={todayLessons.length} icon={School} tone="gold" hint="First bell 08:00" onClick={() => {}} /></Reveal>
          <Reveal delay={180}><Stat label="Marked present today" value={Math.round((week.present / todayTotal) * 100)} icon={BookOpenCheck} tone="coral" delta="1.2%" up hint="Present + late" onClick={() => {}} /></Reveal>
        </div>
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <Reveal delay={40}><TodaySchedule /></Reveal>
          <Reveal delay={100}><AttendanceToday /></Reveal>
          <Reveal delay={160} className="lg:col-span-2 xl:col-span-1"><AIRecs /></Reveal>
        </div>
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <Reveal delay={40}><CalendarWidget /></Reveal>
          <Reveal delay={100}><ActivityTimeline /></Reveal>
          <Reveal delay={160}><PerformanceAnalytics /></Reveal>
        </div>
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <Reveal delay={40}><RevenueAnalytics /></Reveal>
          <Reveal delay={100}><UpcomingHomework /></Reveal>
          <Reveal delay={160}><RecentGrades /></Reveal>
        </div>
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <Reveal delay={40}><AtRisk /></Reveal>
          <Reveal delay={100}><TopStudents /></Reveal>
          <Reveal delay={160}><QuickActions /></Reveal>
        </div>
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <Reveal delay={40}><LatestPayments /></Reveal>
          <Reveal delay={100}><RecentChat /></Reveal>
          <Reveal delay={160}><UnreadAnnouncements /></Reveal>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Reveal delay={40}><TodaySchedule /></Reveal>
      <Reveal delay={100}><AttendanceToday /></Reveal>
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Reveal delay={40}><CalendarWidget /></Reveal>
        <Reveal delay={100}><UpcomingHomework /></Reveal>
        <Reveal delay={160}><RecentGrades /></Reveal>
      </div>
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Reveal delay={40}><RecentChat /></Reveal>
        <Reveal delay={100}><UnreadAnnouncements /></Reveal>
        <Reveal delay={160}><QuickActions /></Reveal>
      </div>
    </div>
  );
}
