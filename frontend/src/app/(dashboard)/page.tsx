"use client";

import { useEffect, useState, useMemo } from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine
} from "recharts";
import {
  TrendingUp, Activity, ArrowUpRight, ArrowDownRight,
  Calendar, Filter, Download
} from "lucide-react";
import { toast } from "sonner";
import { analyzeKPIs } from "../actions";
import { UploadZone } from "../components/UploadZone";

/* ------------------------------------------------------------------ */
/* COMPONENTS                                                         */
/* ------------------------------------------------------------------ */

function KPICard({ label, value, trend, trendValue, sparklineData }: any) {
  return (
    <div className="glass-card rounded-xl p-5 relative overflow-hidden group">
      <div className="flex justify-between items-start mb-2">
        <span className="text-sm text-muted-foreground font-medium">{label}</span>
        <Activity className="h-4 w-4 text-muted-foreground" />
      </div>

      <div className="flex justify-between items-end mt-4">
        <div>
          <p className="text-3xl font-bold">{value}</p>
          <div className="text-xs flex items-center mt-2 font-medium">
            {trend === "up" ? (
              <span className="flex items-center text-green-400 bg-green-400/10 px-1.5 py-0.5 rounded">
                <ArrowUpRight className="h-3 w-3 mr-1" /> {trendValue}
              </span>
            ) : (
              <span className="flex items-center text-red-400 bg-red-400/10 px-1.5 py-0.5 rounded">
                <ArrowDownRight className="h-3 w-3 mr-1" /> {trendValue}
              </span>
            )}
            <span className="ml-2 text-muted-foreground">vs last month</span>
          </div>
        </div>
        
        {/* Sparkline */}
        <div className="w-24 h-12 opacity-80 mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={sparklineData}>
              <Area type="monotone" dataKey="value" stroke={trend === "up" ? "#22c55e" : "#ef4444"} fill={trend === "up" ? "#22c55e" : "#ef4444"} fillOpacity={0.2} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}



function DashboardSkeleton() {
  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6 w-full mt-16 md:mt-0">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="glass-card rounded-xl p-5 h-36 skeleton"></div>
        ))}
      </div>
      <div className="glass-card rounded-xl p-6 h-[400px] skeleton mt-6"></div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* MAIN DASHBOARD                                                     */
/* ------------------------------------------------------------------ */

export default function DashboardPage() {
  const [chartData, setChartData] = useState<any[]>([]);
  const [kpis, setKpis] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMetric, setSelectedMetric] = useState("revenue");
  const [insight, setInsight] = useState("Analyzing patterns...");
  const [liveUsers, setLiveUsers] = useState<number | null>(null);

  const handleCSVUpload = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".csv")) {
      toast.error("Only CSV files are allowed");
      return;
    }

    const text = await file.text();
    const rows = text.split("\n").map(r => r.trim()).filter(r => r);
    
    if (rows.length < 2) {
      alert("No valid data found in CSV");
      return;
    }

    const headers = rows[0].split(",").map(h => h.trim());
    if (headers.length < 2) {
      alert("CSV must have at least one time column and one metric column");
      return;
    }
    
    const dataRows = rows.slice(1);
    
    // Support arbitrarily many columns dynamically
    const payload = headers.slice(1).map((header, colIdx) => {
       const values: number[] = [];
       const timestamps: string[] = [];
       dataRows.forEach(row => {
          const cols = row.split(",");
          if (cols.length > colIdx + 1) {
             const t = cols[0];
             const v = Number(cols[colIdx + 1]);
             if (t && !isNaN(v)) {
                timestamps.push(t);
                values.push(v);
             }
          }
       });
       return { metric_name: header || `Metric_${colIdx+1}`, values, timestamps };
    });

    setLoading(true);
    const res = await analyzeKPIs(payload);

    if (!res.success) {
      setError(res.error || "Failed to analyze CSV");
      setLoading(false);
      return;
    }

    /* ---------------- FORMAT DATA DYNAMICALLY ---------------- */
    const backend = res.data;
    const anomalySets: Record<string, Set<number>> = {};
    
    backend?.results?.forEach((r: any) => {
       anomalySets[r.metric] = new Set(r.anomaly_indices || []);
    });

    const timestamps = payload[0].timestamps;
    
    const formatted: any[] = timestamps.map((t, rowIdx) => {
       const dataPoint: any = { name: t };
       payload.forEach(kpi => {
           dataPoint[kpi.metric_name] = kpi.values[rowIdx];
           dataPoint[`anomaly_${kpi.metric_name}`] = anomalySets[kpi.metric_name]?.has(rowIdx);
       });
       return dataPoint;
    });

    const lastHs = formatted.length > 0 ? formatted[formatted.length - 1] : null;
    const fArr = backend?.forecast?.map((val: number, i: number) => {
       const forecastPoint: any = { name: `+${i + 1}M`, forecastValue: val };
       payload.forEach(kpi => {
          forecastPoint[kpi.metric_name] = null;
          forecastPoint[`anomaly_${kpi.metric_name}`] = false;
       });
       return forecastPoint;
    }) || [];
    
    if (lastHs && fArr.length > 0) {
       lastHs.forecastValue = lastHs[payload[0].metric_name]; // Connect the line for the primary metric
    }

    setChartData([...formatted, ...fArr]);
    setInsight(backend?.insight || "CSV Analyzed successfully cross multiple metrics.");

    // Dynamic KPIs based on exactly the columns uploaded
    const dynamicKpis = payload.map(kpi => {
       const tot = kpi.values.reduce((a, b) => a + (b || 0), 0);
       const anomCount = anomalySets[kpi.metric_name]?.size || 0;
       
       const vals = kpi.values;
       const prev = vals.length > 1 ? vals[vals.length - 2] : 1;
       const curr = vals.length > 0 ? vals[vals.length - 1] : 1;
       const growth = ((curr - prev) / (prev || 1)) * 100;
       
       return {
          label: `Total ${kpi.metric_name}`,
          value: tot.toLocaleString(),
          trend: growth >= 0 ? "up" : "down",
          trendValue: `${Math.abs(growth).toFixed(1)}%`,
          sparklineData: kpi.values.slice(-6).map(v => ({ value: v }))
       };
    });

    setKpis(dynamicKpis);
    setLoading(false);
    toast.success("CSV AI Analysis Complete", { description: "IsolationForest anomaly mapping succeeded." });
  };

  useEffect(() => {
    // WebSocket connection for real-time updates securely tunneling via prod proxy
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8001/ws";
    const ws = new WebSocket(wsUrl);
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.metric === "live_users") {
          setLiveUsers(data.value);
          
          setChartData(prev => {
            if (prev.length === 0) return prev;
            // Filter out existing forecast projections to append actuals
            const actuals = prev.filter(d => !d.name.startsWith("+"));
            const newPoint = { 
               ...actuals[actuals.length - 1], // Inherit existing structure
               name: new Date().toLocaleTimeString('en-US', { hour12: false }), 
               users: data.value 
            };
            return [...actuals.slice(-19), newPoint];
          });
        }
      } catch (e) {
        // silently handle ws errors
      }
    };
    return () => ws.close();
  }, []);

  useEffect(() => {
    setLoading(true);
    // We simulate fetching real data
    const allMetricsData: Record<string, number[]> = {
      revenue: [120, 135, 125, 145, 180, 190, 210, 215, 230, 250, 310, 280],
      users: [5000, 5200, 5100, 5800, 6000, 6500, 7000, 7100, 7500, 8000, 9500, 9200],
      churn: [5.0, 4.8, 5.2, 4.5, 4.0, 3.8, 3.5, 3.6, 3.0, 2.8, 5.0, 2.5],
      sessions: [1200, 1350, 1250, 1400, 1500, 1600, 1750, 1800, 2000, 2100, 2500, 2400]
    };

    const sampleData = [
      {
        metric_name: selectedMetric,
        values: allMetricsData[selectedMetric] || allMetricsData.revenue,
        timestamps: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      },
      {
        metric_name: "users",
        values: allMetricsData.users,
        timestamps: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      }
    ];

    analyzeKPIs(sampleData)
      .then((res) => {
        if (!res.success) {
          setError(res.error || "An unknown error occurred");
          setLoading(false);
          return;
        }

        const backend = res.data;
        const anomalySets: Record<string, Set<number>> = {};
        backend?.results?.forEach((r: any) => {
           anomalySets[r.metric] = new Set(r.anomaly_indices || []);
        });

        const formatted: any[] = sampleData[0].timestamps.map((t, i) => {
           const point: any = { name: t };
           sampleData.forEach(kpi => {
              point[kpi.metric_name] = kpi.values[i];
              point[`anomaly_${kpi.metric_name}`] = anomalySets[kpi.metric_name]?.has(i);
           });
           return point;
        });

        // Forecast data processing
        const lastHistorical = formatted.length > 0 ? formatted[formatted.length - 1] : null;
        const forecastArr = backend?.forecast?.map((val: number, i: number) => {
           const f: any = { name: `+${i + 1}M`, forecastValue: val };
           sampleData.forEach(kpi => { f[kpi.metric_name] = null; f[`anomaly_${kpi.metric_name}`] = false; });
           return f;
        }) || [];

        // Connect the lines seamlessly
        if (lastHistorical && forecastArr.length > 0) {
          lastHistorical.forecastValue = lastHistorical[selectedMetric];
        }

        setChartData([...formatted, ...forecastArr]);
        setInsight(backend?.insight || "Metrics stabilized. No anomalies detected.");
        
        if (anomalySets[selectedMetric]?.size > 0) {
           toast.warning(`AI detected ${anomalySets[selectedMetric]?.size} anomalies in ${selectedMetric}`);
        }

        /* ---------------- KPI DATA ---------------- */
        const primaryKpi = sampleData[0];
        const primaryVals = primaryKpi.values;
        const totalValue = primaryVals.reduce((a: number, b: any) => a + (b ?? 0), 0);
        const prevMonthVal = primaryVals[primaryVals.length - 2] || 1;
        const currentMonthVal = primaryVals[primaryVals.length - 1] || 1;
        const growth = ((currentMonthVal - prevMonthVal) / prevMonthVal) * 100;

        const anomalyCount = anomalySets[selectedMetric]?.size || 0;

        // Sparklines
        const revSparkline = primaryVals.slice(-6).map((v: any) => ({ value: v }));
        const anomalySparkline = formatted.slice(-6).map((d: any) => ({ value: (d[`anomaly_${selectedMetric}`] || d.anomaly_users) ? 10 : 0 }));

        setKpis([
          {
            label: `Total ${selectedMetric}`,
            value: selectedMetric === 'revenue' ? `$${(totalValue ?? 0).toLocaleString()}` : totalValue.toLocaleString(),
            trend: growth >= 0 ? "up" : "down",
            trendValue: `${Math.abs(growth).toFixed(1)}%`,
            sparklineData: revSparkline
          },
          {
            label: "Detected Anomalies",
            value: anomalyCount.toString(),
            trend: "down",
            trendValue: "Recent",
            sparklineData: anomalySparkline
          },
          {
            label: "Active Users (Always On)",
            value: sampleData[1].values.reduce((a,b)=>a+b, 0).toLocaleString(),
            trend: "up",
            trendValue: "4.2%",
            sparklineData: sampleData[1].values.slice(-6).map(v => ({ value: v }))
          }
        ]);

        setLoading(false);
      })
      .catch((err) => {
        setError("Failed to connect to backend");
        setLoading(false);
      });
  }, [selectedMetric]);

  const memoizedChartData = useMemo(() => chartData, [chartData]);

  /* ------------------------------------------------------------------ */
  /* EXPORT REPORT                                                      */
  /* ------------------------------------------------------------------ */
  const exportReport = () => {
    if (chartData.length === 0) {
      toast.error("No data available to export.");
      return;
    }

    const headers = Object.keys(chartData[0]).filter(k => k !== 'forecastValue');
    const csvContent = [
      headers.join(','),
      ...chartData.map(row => headers.map(header => row[header] === null ? "" : row[header]).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `ai_analysis_report_${selectedMetric}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success("AI Report Exported", { description: "Your CSV containing the processed anomaly indices has downloaded." });
  };

  /* ------------------------------------------------------------------ */
  /* UI                                                                 */
  /* ------------------------------------------------------------------ */

  return (
      <div className="w-full">
        
        {/* HEADER */}
        <header className="h-16 border-b border-border bg-background/80 backdrop-blur flex items-center justify-between px-6 sticky top-0 z-10">
          <h1 className="text-xl font-semibold hidden md:block">InsightIQ Overview</h1>
          <h1 className="text-xl font-semibold md:hidden flex items-center gap-2">
            <Activity className="text-primary h-5 w-5" /> InsightIQ
          </h1>

          <div className="flex items-center gap-3">
            {liveUsers !== null && (
              <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-md bg-green-500/10 border border-green-500/20 text-sm text-green-500 font-medium">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                {(liveUsers ?? 0).toLocaleString()} Live 
              </div>
            )}
            
            <button 
              onClick={exportReport}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-semibold shadow-sm transition"
            >
               <Download className="h-4 w-4" />
               <span className="hidden sm:inline">Export Report</span>
            </button>

            <button className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-border bg-card/50 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition">
              <Calendar className="h-4 w-4" />  
              <span className="hidden lg:inline">Last 12 Months</span>
            </button>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-border bg-card/50 text-sm text-muted-foreground">
              <Filter className="h-4 w-4" /> 
              <select 
                value={selectedMetric}
                onChange={(e) => setSelectedMetric(e.target.value)}
                className="bg-transparent outline-none focus:ring-0 text-foreground cursor-pointer"
              >
                <option value="revenue" className="bg-card text-foreground">Revenue</option>
                <option value="users" className="bg-card text-foreground">Active Users</option>
                <option value="churn" className="bg-card text-foreground">Churn Rate</option>
                <option value="sessions" className="bg-card text-foreground">User Sessions</option>
              </select>
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="flex-1 overflow-auto">
          {error ? (
            <div className="max-w-7xl mx-auto p-6 mt-16 md:mt-0">
              <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg">
                ⚠️ {error}
              </div>
            </div>
          ) : loading ? (
            <DashboardSkeleton />
          ) : (
            <div className="max-w-7xl mx-auto p-6 space-y-8">

              <UploadZone onUpload={handleCSVUpload} />

              {/* KPI GRID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {kpis.map((kpi) => (
                  <KPICard key={kpi.label} {...kpi} />
                ))}
              </div>

              {/* 📊 CHART */}
              <div className="glass-card p-6 rounded-xl relative overflow-hidden">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold text-lg">KPI Trend + Anomaly Detection</h3>
                  </div>
                </div>

                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={memoizedChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                         <linearGradient id="colorPrimary" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8}/>
                           <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                         </linearGradient>
                         <linearGradient id="colorSecondary" x1="0" y1="0" x2="0" y2="1">
                           <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                           <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                         </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 20%, 20%)" vertical={false} />
                      <XAxis dataKey="name" stroke="hsl(222, 10%, 64%)" tick={{ fill: 'hsl(222, 10%, 64%)' }} axisLine={false} tickLine={false} dy={10} />
                      <YAxis yAxisId="left" stroke="hsl(222, 10%, 64%)" tick={{ fill: 'hsl(222, 10%, 64%)' }} axisLine={false} tickLine={false} />
                      <YAxis yAxisId="right" orientation="right" stroke="hsl(222, 10%, 64%)" tick={{ fill: 'hsl(222, 10%, 64%)' }} axisLine={false} tickLine={false} />
                      
                      <Tooltip 
                        content={({ active, payload, label }: any) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            const metricKeys = Object.keys(data).filter(k => k !== 'name' && k !== 'forecastValue' && !k.startsWith('anomaly_'));
                            const hasAnyAnomaly = metricKeys.some(k => data[`anomaly_${k}`]);
                            
                            return (
                              <div className="bg-card/95 border border-border p-3 rounded-lg shadow-xl shrink-0 z-50">
                                <p className="font-semibold text-foreground mb-1">{label}</p>
                                
                                {metricKeys.map((metricKey, i) => {
                                  if (data[metricKey] === null || data[metricKey] === undefined) return null;
                                  const isAnomaly = data[`anomaly_${metricKey}`];
                                  const colors = ["#22c55e", "#3b82f6", "#eab308", "#a855f7", "#ec4899"];
                                  const color = colors[i % colors.length];
                                  
                                  return (
                                    <div key={metricKey} className="flex items-center gap-2 mt-2">
                                      <div className="w-2 h-2 rounded-full" style={{ background: isAnomaly ? '#ef4444' : color }}></div>
                                      <span className="text-muted-foreground mr-1 capitalize">{metricKey}:</span>
                                      <span className="font-bold text-foreground">
                                        {metricKey.toLowerCase() === 'revenue' ? '$' : ''}{data[metricKey].toLocaleString()}
                                      </span>
                                    </div>
                                  );
                                })}

                                {hasAnyAnomaly && (
                                  <div className="mt-3 text-xs font-semibold text-red-500 bg-red-400/10 border border-red-500/20 px-2 py-1 rounded inline-block">
                                    ⚠️ Anomaly detected
                                  </div>
                                )}
                              </div>
                            );
                          }
                          return null;
                        }}
                        cursor={{ stroke: 'hsl(222, 20%, 30%)', strokeWidth: 1, strokeDasharray: '4 4' }}
                      />

                      {/* DYNAMIC ANOMALY MARKERS */}
                      {chartData.map((d: any, idx: number) => {
                        const hasAnomaly = Object.keys(d).some(k => k.startsWith('anomaly_') && d[k]);
                        if (hasAnomaly) {
                          return <ReferenceLine yAxisId="left" key={`ref-${idx}`} x={d.name} stroke="#ef4444" strokeOpacity={0.3} strokeDasharray="4 4" />;
                        }
                        return null;
                      })}

                      {/* DYNAMIC METRIC LINES */}
                      {memoizedChartData.length > 0 && Object.keys(memoizedChartData[0])
                        .filter(k => k !== 'name' && k !== 'forecastValue' && !k.startsWith('anomaly_'))
                        .map((metricKey, i) => {
                          const colors = ["#22c55e", "#3b82f6", "#eab308", "#a855f7", "#ec4899"];
                          const isPrimary = i % 2 === 0;
                          const color = colors[i % colors.length];
                          
                          return (
                            <Area
                              key={metricKey}
                              yAxisId={isPrimary ? "left" : "right"}
                              type="monotone"
                              dataKey={metricKey}
                              name={metricKey}
                              stroke={color}
                              fill={isPrimary ? "url(#colorPrimary)" : "url(#colorSecondary)"}
                              strokeWidth={2}
                              dot={(props: any) => {
                                const { cx, cy, payload, index } = props;
                                const isAnomaly = payload[`anomaly_${metricKey}`];
                                return (
                                  <circle
                                    key={`dot-${metricKey}-${index}`}
                                    cx={cx}
                                    cy={cy}
                                    r={isAnomaly ? 6 : 3}
                                    fill={isAnomaly ? "red" : color}
                                  />
                                );
                              }}
                            />
                          );
                      })}
                      {/* FORECAST LINE (DEEP LEARNING / LSTM) */}
                      <Area
                        yAxisId="left"
                        type="monotone"
                        dataKey="forecastValue"
                        name="Deep Learning Forecast"
                        stroke="#3b82f6"
                        fill="transparent"
                        strokeWidth={3}
                        strokeDasharray="5 5"
                        dot={false}
                        activeDot={{ r: 6, fill: "#3b82f6", stroke: "#fff", strokeWidth: 2 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* AI Insight */}
                <div className="mt-6 flex items-start gap-3 p-4 bg-primary/5 border border-primary/20 rounded-lg">
                  <div className="p-2 bg-primary/20 rounded-full text-primary mt-0.5">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-foreground mb-1">AI Automated Insight</h4>
                    <p className="text-sm text-muted-foreground">
                      {insight}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
  );
}