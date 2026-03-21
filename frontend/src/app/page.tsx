"use client";

import { useEffect, useState } from "react";
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
} from "recharts";

import {
    TrendingUp,
    Activity,
    ArrowUpRight,
    ArrowDownRight,
} from "lucide-react";

import { analyzeKPIs } from "./actions";

/* KPI CARD */
function KPICard({ label, value, trend }: any) {
    return (
        <div className="glass-card rounded-xl p-5">
            <div className="flex justify-between mb-2">
                <span className="text-sm text-muted-foreground">{label}</span>
                <Activity className="h-4 w-4 text-muted-foreground" />
            </div>

            <p className="text-2xl font-bold">{value}</p>

            <div className="text-xs flex items-center mt-2">
                {trend === "up" ? (
                    <ArrowUpRight className="h-3 w-3 text-green-400" />
                ) : (
                    <ArrowDownRight className="h-3 w-3 text-red-400" />
                )}
                <span className="ml-1 capitalize">{trend}</span>
            </div>
        </div>
    );
}

/* MAIN DASHBOARD */
export default function DashboardPage() {
    const [chartData, setChartData] = useState<any[]>([]);
    const [kpis, setKpis] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const sampleData = [
            {
                metric_name: "revenue",
                values: [100, 200, 150, 300],
                timestamps: ["Jan", "Feb", "Mar", "Apr"],
            },
        ];

        analyzeKPIs(sampleData)
            .then((res) => {
                if (!res.success) {
                    setError(res.error || "Error");
                    setLoading(false);
                    return;
                }

                const backend = res.data;

                const formatted = backend.results.map((item: any, i: number) => ({
                    name: item.timestamp || `T${i}`,
                    value: item.value,
                    anomaly: item.is_anomaly,
                }));

                setChartData(formatted);

                setKpis([
                    {
                        label: "Total Value",
                        value: formatted.reduce((a: number, b: any) => a + b.value, 0),
                        trend: "up",
                    },
                    {
                        label: "Anomalies",
                        value: formatted.filter((d: any) => d.anomaly).length,
                        trend: "down",
                    },
                ]);

                setLoading(false);
            })
            .catch(() => {
                setError("Backend connection failed");
                setLoading(false);
            });
    }, []);

    if (loading) return <p className="p-6">Loading...</p>;
    if (error) return <p className="p-6 text-red-500">{error}</p>;

    return (
        <div className="max-w-7xl mx-auto p-6">

            <h1 className="text-3xl font-bold mb-6">
                AI Business Dashboard
            </h1>

            {/* KPI */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {kpis.map((kpi) => (
                    <KPICard key={kpi.label} {...kpi} />
                ))}
            </div>

            {/* CHART */}
            <div className="glass-card p-6 rounded-xl">
                <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    <h3 className="font-semibold">
                        KPI Trend + Anomaly Detection
                    </h3>
                </div>

                <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />

                            <Line
                                type="monotone"
                                dataKey="value"
                                stroke="#22c55e"
                                strokeWidth={2}
                                dot={(props: any) => {
                                    const { cx, cy, payload, index } = props;

                                    return (
                                        <circle
                                            key={`dot-${index}`}
                                            cx={cx}
                                            cy={cy}
                                            r={payload.anomaly ? 6 : 3}
                                            fill={payload.anomaly ? "red" : "#22c55e"}
                                        />
                                    );
                                }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <p className="mt-4 text-sm text-muted-foreground">
                    AI Insight: Red dots indicate anomalies detected using statistical analysis.
                </p>
            </div>
        </div>
    );
}