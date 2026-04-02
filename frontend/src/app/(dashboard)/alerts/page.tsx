"use client";
import { useEffect, useState } from "react";
import { AlertCircle, Clock, Activity, ShieldAlert } from "lucide-react";

type Alert = {
  id: string;
  metric: string;
  timestamp: string;
  value: number;
  message: string;
  severity: "high" | "medium";
  time_detected: string;
};

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = async () => {
    try {
      const res = await fetch("http://localhost:8001/alerts");
      const data = await res.json();
      if (data.success) {
        setAlerts(data.alerts);
      }
    } catch (e) {
      console.error("Failed to fetch alerts:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-6 md:p-10 text-foreground max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <ShieldAlert className="text-red-500 h-8 w-8" /> System Alerts
          </h1>
          <p className="text-muted-foreground mt-2">Real-time log of machine learning anomalies and KPI volatility.</p>
        </div>
        <div className="bg-card border border-border px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
          <span className="text-sm font-medium">{alerts.length} Active Triggers</span>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
        </div>
      ) : alerts.length === 0 ? (
        <div className="border border-border bg-card/50 rounded-xl p-16 text-center text-muted-foreground flex flex-col items-center gap-4">
          <Activity className="h-12 w-12 text-primary/40" />
          <p className="text-lg font-medium">No anomalies detected yet.</p>
          <p className="text-sm">Metrics are stable. Data ingested via the dashboard will populate this log if volatile.</p>
        </div>
      ) : (
        <div className="border border-border bg-card rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-muted/50 border-b border-border text-sm text-muted-foreground">
                <th className="p-4 font-medium">Severity</th>
                <th className="p-4 font-medium">Metric</th>
                <th className="p-4 font-medium">Message</th>
                <th className="p-4 font-medium">Trigger Value</th>
                <th className="p-4 font-medium hidden md:table-cell">Time Detected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {alerts.map((alert) => (
                <tr key={alert.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4">
                    <span 
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        alert.severity === "high" 
                          ? "bg-red-500/10 text-red-500 border border-red-500/20" 
                          : "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20"
                      }`}
                    >
                      <AlertCircle className="w-3.5 h-3.5" />
                      {alert.severity.toUpperCase()}
                    </span>
                  </td>
                  <td className="p-4 font-medium capitalize">{alert.metric}</td>
                  <td className="p-4">{alert.message}</td>
                  <td className="p-4 font-mono font-bold">{alert.value.toLocaleString()}</td>
                  <td className="p-4 text-muted-foreground hidden md:flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5" /> {new Date(alert.time_detected).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
