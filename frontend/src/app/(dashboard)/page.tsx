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
import { motion } from "framer-motion";

/* ------------------------------------------------------------------ */
/* COMPONENTS                                                         */
/* ------------------------------------------------------------------ */

function SupplyChainCard({ label, value, trend, trendValue, sparklineData }: any) {
  return (
    <motion.div 
      whileHover={{ rotateX: 3, rotateY: -3, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 400, damping: 15 }}
      className="glass-panel p-5 relative overflow-hidden group cursor-pointer"
    >
      <div className="flex justify-between items-start mb-2">
        <span className="text-sm font-semibold text-indigo-300 uppercase tracking-wider">{label}</span>
        <Activity className="h-4 w-4 text-cyan-400" />
      </div>

      <div className="flex justify-between items-end mt-4">
        <div>
          <p className="text-3xl font-bold tracking-tight text-white mb-1.5">{value}</p>
          <div className="text-xs flex items-center font-medium">
            {trend === "up" ? (
              <span className="flex items-center text-cyan-400 bg-cyan-400/10 px-1.5 py-0.5 rounded border border-cyan-400/20">
                <ArrowUpRight className="h-3 w-3 mr-1" /> {trendValue}
              </span>
            ) : (
              <span className="flex items-center text-red-400 bg-red-400/10 px-1.5 py-0.5 rounded border border-red-400/20">
                <ArrowDownRight className="h-3 w-3 mr-1" /> {trendValue}
              </span>
            )}
            <span className="ml-2 text-indigo-300/50">vs last period</span>
          </div>
        </div>
        
        {/* Sparkline */}
        <div className="w-24 h-12 opacity-80 mt-2">
          {sparklineData && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineData}>
                <Area type="monotone" dataKey="value" stroke={trend === "up" ? "#00FFFF" : "#ef4444"} fill={trend === "up" ? "#00FFFF" : "#ef4444"} fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6 w-full mt-16 md:mt-0">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="glass-panel p-5 h-36 skeleton"></div>
        ))}
      </div>
      <div className="glass-panel p-6 h-[400px] skeleton mt-6"></div>
    </div>
  )
}

function IntelligenceFeed({ insight }: { insight: string }) {
  const insights = insight.split(" | ").filter(Boolean);
  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="flex items-center justify-between px-2 pt-2 pb-4 border-b border-indigo-500/20">
         <h3 className="text-xs font-bold tracking-widest text-indigo-300 uppercase">Intelligence Feed</h3>
         <div className="flex items-center gap-2">
           <div className="w-2 h-2 rounded-full breathe-cyan-light"></div>
           <span className="text-[10px] text-cyan-400 uppercase tracking-widest font-semibold">Engine Active</span>
         </div>
      </div>
      <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-hide pb-20">
        {insights.length === 0 ? (
          <div className="glass-panel p-4 text-sm text-indigo-200/50 italic">Awaiting LSTM trace sequence...</div>
        ) : (
          insights.map((msg, i) => (
             <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.15 }}
                key={i}
                className="glass-panel p-4 pb-5 border-l-2 border-l-indigo-500 hover:border-l-cyan-400 transition-colors"
             >
                <div suppressHydrationWarning className="text-[10px] text-indigo-300/40 mb-2 font-mono tracking-wider">{new Date().toLocaleTimeString()}</div>
                <p className="text-xs text-indigo-100 font-medium leading-relaxed">{msg}</p>
             </motion.div>
          ))
        )}
      </div>
    </div>
  );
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
  const [insight, setInsight] = useState("Initializing LSTM Engine...");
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
       lastHs.forecastValue = lastHs[payload[0].metric_name]; 
    }

    setChartData([...formatted, ...fArr]);
    setInsight(backend?.insight || "CSV Analyzed successfully cross multiple metrics.");

    // Injecting into Supply Chain variables dynamically based on CSV
    const dynamicKpis = payload.map(kpi => {
       const tot = kpi.values.reduce((a, b) => a + (b || 0), 0);
       const anomCount = anomalySets[kpi.metric_name]?.size || 0;
       
       const vals = kpi.values;
       const prev = vals.length > 1 ? vals[vals.length - 2] : 1;
       const curr = vals.length > 0 ? vals[vals.length - 1] : 1;
       const growth = ((curr - prev) / (prev || 1)) * 100;
       
       return {
          label: `${kpi.metric_name} Flow`,
          value: tot.toLocaleString(),
          trend: growth >= 0 ? "up" : "down",
          trendValue: `${Math.abs(growth).toFixed(1)}%`,
          sparklineData: kpi.values.slice(-6).map(v => ({ value: v }))
       };
    });

    setKpis(dynamicKpis);
    setLoading(false);
    toast.success("CSV Neural Analysis Complete");
  };

  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8001/ws";
    const ws = new WebSocket(wsUrl);
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.metric === "live_users") {
          setLiveUsers(data.value);
          
          setChartData(prev => {
            if (prev.length === 0) return prev;
            const actuals = prev.filter(d => !d.name.startsWith("+"));
            const newPoint = { 
               ...actuals[actuals.length - 1], 
               name: new Date().toLocaleTimeString('en-US', { hour12: false }), 
               users: data.value 
            };
            return [...actuals.slice(-19), newPoint];
          });
        }
      } catch (e) {}
    };
    return () => ws.close();
  }, []);

  useEffect(() => {
    setLoading(true);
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

        const lastHistorical = formatted.length > 0 ? formatted[formatted.length - 1] : null;
        const forecastArr = backend?.forecast?.map((val: number, i: number) => {
           const f: any = { name: `+${i + 1}M`, forecastValue: val };
           sampleData.forEach(kpi => { f[kpi.metric_name] = null; f[`anomaly_${kpi.metric_name}`] = false; });
           return f;
        }) || [];

        if (lastHistorical && forecastArr.length > 0) {
          lastHistorical.forecastValue = lastHistorical[selectedMetric];
        }

        setChartData([...formatted, ...forecastArr]);
        setInsight(backend?.insight || "Metrics stabilized via Neural Scan.");
        
        const primaryKpi = sampleData[0];
        const primaryVals = primaryKpi.values;
        const totalValue = primaryVals.reduce((a: number, b: any) => a + (b ?? 0), 0);
        const prevMonthVal = primaryVals[primaryVals.length - 2] || 1;
        const currentMonthVal = primaryVals[primaryVals.length - 1] || 1;
        const growth = ((currentMonthVal - prevMonthVal) / prevMonthVal) * 100;

        const revSparkline = primaryVals.slice(-6).map((v: any) => ({ value: v }));
        const anomalySparkline = formatted.slice(-6).map((d: any) => ({ value: (d[`anomaly_${selectedMetric}`]) ? 10 : 0 }));

        // Setting dynamic 3D Cards for Supply Chain
        setKpis([
          {
            label: "Mumbai Trade Revenue",
            value: `$${(totalValue * 0.6).toLocaleString()}`,
            trend: growth >= 0 ? "up" : "down",
            trendValue: `${Math.abs(growth).toFixed(1)}%`,
            sparklineData: revSparkline
          },
          {
            label: "Delhi Availability Limits",
            value: "94.2%",
            trend: "down",
            trendValue: "1.1%",
            sparklineData: anomalySparkline
          },
          {
            label: "Kolkata Hub Stock levels",
            value: "14,028",
            trend: "up",
            trendValue: "3.4%",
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

  const exportReport = () => {
    if (chartData.length === 0) { toast.error("No data"); return; }
    const headers = Object.keys(chartData[0]).filter(k => k !== 'forecastValue');
    const csvContent = [
      headers.join(','),
      ...chartData.map(row => headers.map(header => row[header] === null ? "" : row[header]).join(','))
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url;
    link.setAttribute('download', `nexus_ml_report_${selectedMetric}.csv`);
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    toast.success("AI Trace Exported");
  };

  /* ------------------------------------------------------------------ */
  /* UI - NEURAL LAYOUT                                                 */
  /* ------------------------------------------------------------------ */

  return (
      <div className="flex w-full h-[calc(100vh)] bg-transparent overflow-hidden">
        
        {/* Central Core Area (60-85% depending on Feed visibility) */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          
          {/* HEADER */}
          <header className="h-16 border-b border-indigo-500/20 bg-card/10 backdrop-blur-sm flex items-center justify-between px-6 shrink-0 relative z-20">
            <h1 className="text-xl font-bold tracking-widest uppercase text-indigo-100 hidden md:flex items-center gap-2">
               <Activity className="h-5 w-5 text-cyan-400" /> Nexus Core
            </h1>
  
            <div className="flex items-center gap-3">
              {liveUsers !== null && (
                <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-md border border-cyan-400/30 text-xs text-cyan-400 font-medium uppercase tracking-wider bg-cyan-400/10">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></div>
                  {(liveUsers ?? 0).toLocaleString()} Live Neural Links
                </div>
              )}
              
              <button 
                onClick={exportReport}
                className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold uppercase tracking-wider backdrop-blur-md transition-all border border-indigo-400/50"
              >
                 <Download className="h-4 w-4" />
                 <span className="hidden sm:inline">Trace Output</span>
              </button>
  
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-indigo-500/30 bg-card/20 text-xs text-indigo-300 font-semibold uppercase tracking-wider">
                <Filter className="h-4 w-4" /> 
                <select 
                  value={selectedMetric}
                  onChange={(e) => setSelectedMetric(e.target.value)}
                  className="bg-transparent outline-none focus:ring-0 text-white cursor-pointer"
                >
                  <option value="revenue" className="bg-[#0A192F] text-indigo-100">Revenue Volume</option>
                  <option value="users" className="bg-[#0A192F] text-indigo-100">Live Traffic</option>
                  <option value="churn" className="bg-[#0A192F] text-indigo-100">Defect Rate</option>
                  <option value="sessions" className="bg-[#0A192F] text-indigo-100">Node Activity</option>
                </select>
              </div>
            </div>
          </header>
  
          {/* CONTENT WITH 3D PERSPECTIVE */}
          <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8" style={{ perspective: '1200px' }}>
            <div style={{ transform: 'rotateX(2deg) translateY(5px)', transformOrigin: 'top center' }} className="transition-all duration-1000 ease-in-out">
               
              {error ? (
                <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg">⚠️ {error}</div>
              ) : loading ? (
                <DashboardSkeleton />
              ) : (
                <div className="space-y-8 max-w-6xl mx-auto pb-12">
    
                  <UploadZone onUpload={handleCSVUpload} />
    
                  {/* KPI SUPPLY CHAIN GRID */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {kpis.map((kpi) => (
                      <SupplyChainCard key={kpi.label} {...kpi} />
                    ))}
                  </div>
    
                  {/* NEURAL CHART */}
                  <div className="glass-panel p-6 pb-2 relative overflow-hidden">
                    <div className="flex items-center justify-between mb-8 pb-4 border-b border-indigo-500/20">
                      <div className="flex items-center gap-3">
                        <TrendingUp className="h-5 w-5 text-cyan-400" />
                        <h3 className="font-bold text-lg text-indigo-100 tracking-wider">LSTM Forecasting Core</h3>
                      </div>
                    </div>
    
                    <div className="h-[450px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={memoizedChartData} margin={{ top: 20, right: 30, left: -20, bottom: 0 }}>
                          <defs>
                             <linearGradient id="colorHistorical" x1="0" y1="0" x2="0" y2="1">
                               <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.6}/>
                               <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                             </linearGradient>
                          </defs>
                          
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(79, 70, 229, 0.15)" vertical={false} />
                          <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" axisLine={false} tickLine={false} dy={10} fontSize={12} />
                          <YAxis yAxisId="left" stroke="rgba(255,255,255,0.4)" axisLine={false} tickLine={false} fontSize={12} />
                          
                          <Tooltip 
                            content={({ active, payload, label }: any) => {
                              if (active && payload && payload.length) {
                                const data = payload[0].payload;
                                const metricKeys = Object.keys(data).filter(k => k !== 'name' && k !== 'forecastValue' && !k.startsWith('anomaly_'));
                                const hasAnyAnomaly = metricKeys.some(k => data[`anomaly_${k}`]);
                                
                                return (
                                  <div className="glass-panel p-4 outline-none border-indigo-500 shrink-0 z-50 shadow-2xl">
                                    <p className="font-mono text-cyan-400 mb-2 italic border-b border-indigo-500/30 pb-1">{label}</p>
                                    
                                    {metricKeys.map((metricKey, i) => {
                                      if (data[metricKey] == null) return null;
                                      const isAnomaly = data[`anomaly_${metricKey}`];
                                      
                                      return (
                                        <div key={metricKey} className="flex items-center gap-3 mt-2">
                                          <div className={`w-2 h-2 rounded-full ${isAnomaly ? 'bg-red-500 animate-pulse' : 'bg-indigo-400'}`}></div>
                                          <span className="text-indigo-200 capitalize text-sm">{metricKey}:</span>
                                          <span className="font-bold text-white text-sm">
                                            {metricKey.toLowerCase() === 'revenue' ? '$' : ''}{data[metricKey].toLocaleString()}
                                          </span>
                                        </div>
                                      );
                                    })}
    
                                    {hasAnyAnomaly && (
                                      <div className="mt-4 text-xs font-bold text-red-400 bg-red-400/10 border border-red-500/30 px-2 py-1.5 rounded uppercase tracking-wider text-center">
                                        ⚠️ Trace Divergence
                                      </div>
                                    )}
                                  </div>
                                );
                              }
                              return null;
                            }}
                            cursor={{ stroke: 'rgba(0, 255, 255, 0.4)', strokeWidth: 1, strokeDasharray: '4 4' }}
                          />
    
                          {/* PULSING ANOMALY MARKERS */}
                          {chartData.map((d: any, idx: number) => {
                            const hasAnomaly = Object.keys(d).some(k => k.startsWith('anomaly_') && d[k]);
                            if (hasAnomaly) {
                              return <ReferenceLine yAxisId="left" key={`ref-${idx}`} x={d.name} stroke="rgba(239, 68, 68, 0.4)" strokeDasharray="3 3" />;
                            }
                            return null;
                          })}
    
                          {/* DYNAMIC HISTORICAL AREA */}
                          {memoizedChartData.length > 0 && Object.keys(memoizedChartData[0])
                            .filter(k => k !== 'name' && k !== 'forecastValue' && !k.startsWith('anomaly_'))
                            .map((metricKey, i) => (
                                <Area
                                  key={metricKey}
                                  yAxisId="left"
                                  type="monotone"
                                  dataKey={metricKey}
                                  stroke="#4F46E5"
                                  fill="url(#colorHistorical)"
                                  strokeWidth={3}
                                  activeDot={{ r: 6, fill: "#4F46E5", stroke: "#00FFFF", strokeWidth: 2 }}
                                  dot={(props: any) => {
                                    const { cx, cy, payload, index } = props;
                                    const isAnomaly = payload[`anomaly_${metricKey}`];
                                    if(isAnomaly) {
                                       return (
                                          <circle key={`dot-${index}`} cx={cx} cy={cy} r={7} className="pulse-anomaly" fill="#ef4444" stroke="#fff" strokeWidth={1} />
                                       );
                                    }
                                    return <circle key={`dot-${index}`} cx={cx} cy={cy} r={0} />;
                                  }}
                                />
                            ))}
    
                          {/* GLOWING LSTM FORECAST PATH */}
                          <Area
                            yAxisId="left"
                            type="monotone"
                            dataKey="forecastValue"
                            name="Deep Learning Forecast"
                            stroke="#00FFFF"
                            fill="transparent"
                            strokeWidth={3}
                            className="glow-cyan"
                            strokeDasharray="6 6"
                            dot={false}
                            activeDot={{ r: 8, fill: "#00FFFF", stroke: "#0A192F", strokeWidth: 2 }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Intelligence Feed Sidebar (25%) */}
        <div className="w-[320px] 2xl:w-[400px] border-l border-indigo-500/20 bg-card/10 backdrop-blur-xl hidden xl:block shadow-2xl z-30">
           <IntelligenceFeed insight={insight} />
        </div>
      </div>
  );
}