import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "./components/Sidebar";
import { Toaster } from "sonner";

export const metadata: Metadata = {
    title: "InsightIQ — AI-Powered Anomaly Detection & KPI Analytics",
    description: "Real-time anomaly detection and KPI visualization powered by AI and Scikit-learn.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className="dark">
            <body className="min-h-screen bg-background font-sans text-foreground">
                <div className="flex min-h-screen">
                    <Sidebar />
                    <div className="flex-1 flex flex-col min-w-0 relative">
                        <div className="pointer-events-none fixed inset-0 overflow-hidden z-[-1]">
                            <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-emerald-500/8 blur-3xl" />
                            <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-cyan-500/8 blur-3xl" />
                        </div>
                        <main className="flex-1 overflow-auto">{children}</main>
                    </div>
                </div>
                <Toaster richColors position="bottom-right" theme="dark" />
            </body>
        </html>
    );
}
