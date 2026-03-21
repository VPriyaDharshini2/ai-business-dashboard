"use server";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:8001";

export async function analyzeKPIs(data: {
    metric_name: string;
    values: number[];
    timestamps: string[];
}[]) {
    try {
        const response = await fetch(`${BACKEND_URL}/analyze`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });
        if (!response.ok) return { success: false, error: `Backend returned ${response.status}` };
        const result = await response.json();
        return { success: true, data: result };
    } catch (error) {
        return { success: false, error: error instanceof Error ? error.message : "Connection failed" };
    }
}
const BASE_URL = "http://127.0.0.1:8001";

export async function analyzeKPI(data: any) {
    const res = await fetch(`${BASE_URL}/analyze`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
    });

    return res.json();
}