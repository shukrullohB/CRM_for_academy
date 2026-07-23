"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { attendanceTrend, gradeDistribution, revenueTrend } from "@/lib/data";
import { cn } from "@/lib/utils";

const tooltipStyle = {
  border: "1px solid #E5E7EB",
  borderRadius: 14,
  boxShadow: "0 18px 45px rgba(15, 23, 42, 0.10)",
  fontSize: 12,
  backgroundColor: "#ffffff"
};

const TimeFilter = ({ active, onChange }: { active: string; onChange: (value: string) => void }) => {
  const options = ["Week", "Month", "Year"];
  return (
    <div className="mb-3 flex gap-1 rounded-xl bg-slate-100 p-1 text-xs font-medium">
      {options.map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          className={cn(
            "rounded-lg px-3 py-1.5 transition-all",
            active === opt
              ? "bg-white text-primary shadow-sm"
              : "text-muted hover:text-ink"
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  );
};

export function AttendanceChart() {
  const [timeFilter, setTimeFilter] = useState("Week");
  const data = timeFilter === "Year" ? attendanceTrend.slice().reverse() : attendanceTrend;

  return (
    <div className="flex h-full flex-col">
      <TimeFilter active={timeFilter} onChange={setTimeFilter} />
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }} barSize={34}>
          <defs>
            <linearGradient id="presentGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
            <linearGradient id="lateGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id="absentGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F87171" />
              <stop offset="100%" stopColor="#EF4444" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.7} />
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
          <Tooltip cursor={{ fill: "#F8FAFC" }} contentStyle={tooltipStyle} />
          <Bar dataKey="present" stackId="a" fill="url(#presentGradient)" radius={[8, 8, 0, 0]} />
          <Bar dataKey="late" stackId="a" fill="url(#lateGradient)" />
          <Bar dataKey="absent" stackId="a" fill="url(#absentGradient)" />
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-3 flex items-center justify-center gap-4 text-xs">
        <div className="flex items-center gap-1.5">
          <div className="h-2 w-2 rounded-full bg-blue-500" />
          <span className="text-muted">Present</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2 w-2 rounded-full bg-amber-400" />
          <span className="text-muted">Late</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="h-2 w-2 rounded-full bg-red-400" />
          <span className="text-muted">Absent</span>
        </div>
      </div>
    </div>
  );
}

export function RevenueChart() {
  const [timeFilter, setTimeFilter] = useState("Month");
  const data = timeFilter === "Year" ? revenueTrend.slice().reverse() : revenueTrend;

  return (
    <div className="flex h-full flex-col">
      <TimeFilter active={timeFilter} onChange={setTimeFilter} />
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
          <defs>
            <linearGradient id="revenueArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563EB" stopOpacity={0.24} />
              <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.72} />
          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: "#64748B", fontSize: 12 }} />
          <Tooltip contentStyle={tooltipStyle} />
          <Area type="monotone" dataKey="value" stroke="#2563EB" fill="url(#revenueArea)" strokeWidth={3} dot={{ r: 4, fill: "#fff", stroke: "#2563EB", strokeWidth: 2 }} activeDot={{ r: 6, fill: "#2563EB" }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GradeDistributionChart() {
  const colors = ["#2563EB", "#16A34A", "#7C3AED", "#F59E0B", "#EF4444"];
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <defs>
          {colors.map((color, index) => (
            <linearGradient key={index} id={`gradeGradient${index}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.8} />
              <stop offset="100%" stopColor={color} stopOpacity={0.5} />
            </linearGradient>
          ))}
        </defs>
        <Pie data={gradeDistribution} innerRadius={62} outerRadius={86} paddingAngle={4} dataKey="value" cornerRadius={8}>
          {gradeDistribution.map((entry, index) => (
            <Cell key={entry.name} fill={`url(#gradeGradient${index})`} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
      </PieChart>
    </ResponsiveContainer>
  );
}
