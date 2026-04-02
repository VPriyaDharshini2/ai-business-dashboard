"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, BarChart3, Bell, Settings, Activity } from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();

  const navItems = [
    { name: "Overview", path: "/", icon: <LayoutDashboard className="h-5 w-5" /> },
    { name: "Analytics", path: "/analytics", icon: <BarChart3 className="h-5 w-5" /> },
    { name: "Alerts", path: "/alerts", icon: <Bell className="h-5 w-5" /> },
    { name: "Settings", path: "/settings", icon: <Settings className="h-5 w-5" /> },
  ];

  return (
    <div className="w-64 border-r border-border bg-card/30 hidden md:flex flex-col h-screen sticky top-0">
      <div className="p-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Activity className="text-primary" /> Nexus AI
        </h2>
      </div>
      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => (
          <Link key={item.path} href={item.path}>
            <div
              className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition ${
                pathname === item.path
                  ? "bg-green-500/20 text-green-400 font-semibold"
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              }`}
            >
              {item.icon}
              {item.name}
            </div>
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
            AD
          </div>
          <div className="text-sm">
            <p className="font-medium">Admin User</p>
            <p className="text-muted-foreground text-xs">admin@nexus.ai</p>
          </div>
        </div>
      </div>
    </div>
  );
}
