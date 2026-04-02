"use client";

import {
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { BarChart3, PieChart as PieIcon, Activity } from "lucide-react";

const regionData = [
  { name: "North America", revenue: 145000, target: 120000 },
  { name: "Europe", revenue: 95000, target: 100000 },
  { name: "Asia Pacific", revenue: 110000, target: 90000 },
  { name: "Latin America", revenue: 45000, target: 50000 },
];

const trafficData = [
  { name: "Organic Search", value: 45 },
  { name: "Direct", value: 25 },
  { name: "Social Media", value: 15 },
  { name: "Referral", value: 15 },
];

const retentionData = [
  { month: "Jan", retention: 100, churn: 0 },
  { month: "Feb", retention: 95, churn: 5 },
  { month: "Mar", retention: 91, churn: 4 },
  { month: "Apr", retention: 88, churn: 3 },
  { month: "May", retention: 85, churn: 3 },
  { month: "Jun", retention: 82, churn: 3 },
];

const COLORS = ["#3b82f6", "#22c55e", "#eab308", "#a855f7"];

export default function AnalyticsPage() {
  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <BarChart3 className="text-primary h-8 w-8" /> Deep Analytics Hub
          </h1>
          <p className="text-muted-foreground mt-2">Granular breakdown of cohort performance, regional distribution, and traffic sources.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* BAR CHART: REGIONAL */}
        <div className="glass-card p-6 rounded-xl border border-border">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-500" /> Regional Revenue vs Targets
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 20%, 20%)" vertical={false} />
                <XAxis dataKey="name" stroke="hsl(222, 10%, 64%)" tick={{ fill: 'hsl(222, 10%, 64%)', fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis stroke="hsl(222, 10%, 64%)" tick={{ fill: 'hsl(222, 10%, 64%)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v/1000}k`} />
                <Tooltip 
                  cursor={{ fill: 'hsl(222, 20%, 20%)' }}
                  contentStyle={{ backgroundColor: 'hsl(222, 47%, 11%)', borderColor: 'hsl(222, 20%, 30%)', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Legend wrapperStyle={{ paddingTop: "20px" }} />
                <Bar dataKey="revenue" name="Actual Revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" name="Target" fill="#22c55e" radius={[4, 4, 0, 0]} opacity={0.6} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* PIE CHART: TRAFFIC */}
        <div className="glass-card p-6 rounded-xl border border-border">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <PieIcon className="h-5 w-5 text-purple-500" /> Acquisition Sources
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={trafficData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {trafficData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(222, 47%, 11%)', borderColor: 'hsl(222, 20%, 30%)', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                  formatter={(value: number) => [`${value}%`, 'Share']}
                />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AREA CHART: RETENTION */}
        <div className="glass-card p-6 rounded-xl border border-border lg:col-span-2">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-500">
              <path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>
            </svg> 
            User Cohort Retention Degradation
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={retentionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRetention" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorChurn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 20%, 20%)" vertical={false} />
                <XAxis dataKey="month" stroke="hsl(222, 10%, 64%)" tick={{ fill: 'hsl(222, 10%, 64%)', fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis stroke="hsl(222, 10%, 64%)" tick={{ fill: 'hsl(222, 10%, 64%)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(222, 47%, 11%)', borderColor: 'hsl(222, 20%, 30%)', borderRadius: '8px' }}
                />
                <Legend wrapperStyle={{ paddingTop: "20px" }} />
                <Area type="monotone" dataKey="retention" name="Active Users %" stroke="#22c55e" strokeWidth={3} fillOpacity={1} fill="url(#colorRetention)" />
                <Area type="monotone" dataKey="churn" name="Cum. Churn %" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorChurn)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
