"use client";

import { useState } from "react";
import { Settings, Shield, Bell, Key, Database, Mail, Smartphone, RefreshCw, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const [sensitivity, setSensitivity] = useState("2.0");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    toast.success("Settings saved successfully: updated AI baseline metric to " + sensitivity + "σ");
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Settings className="text-primary h-8 w-8" /> General Settings
        </h1>
        <p className="text-muted-foreground mt-2">Manage your AI configurations, billing, and system preferences.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Navigation Sidebar inside Settings */}
        <div className="md:col-span-1 space-y-1">
          <button className="w-full text-left px-4 py-2 bg-primary/10 text-primary font-medium rounded-lg border border-primary/20">
            System & ML
          </button>
          <button className="w-full text-left px-4 py-2 text-muted-foreground hover:bg-muted hover:text-foreground font-medium rounded-lg transition">
            Notifications
          </button>
          <button className="w-full text-left px-4 py-2 text-muted-foreground hover:bg-muted hover:text-foreground font-medium rounded-lg transition">
            API & Webhooks
          </button>
          <button className="w-full text-left px-4 py-2 text-muted-foreground hover:bg-muted hover:text-foreground font-medium rounded-lg transition">
            Team Access
          </button>
        </div>

        {/* Content Area */}
        <div className="md:col-span-3 space-y-6">
          
          {/* Machine Learning Config */}
          <div className="glass-card rounded-xl border border-border p-6 shadow-sm">
            <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
              <Database className="h-5 w-5 text-blue-500" /> AI Anomaly Detection Engine
            </h2>
            <div className="space-y-6">
              
              <div className="space-y-3">
                <label className="text-sm font-medium flex items-center justify-between">
                  <span>Threshold Sensitivity (Z-Score Fallback)</span>
                  <span className="text-primary font-bold">{sensitivity} σ</span>
                </label>
                <input 
                  type="range" 
                  min="1.0" max="4.0" step="0.1" 
                  value={sensitivity}
                  onChange={(e) => setSensitivity(e.target.value)}
                  className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary" 
                />
                <p className="text-xs text-muted-foreground">Lower values will detect more micro-anomalies (higher noise). Higher values only trigger on extreme deviations.</p>
              </div>

              <div className="pt-4 border-t border-border flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-foreground">Auto-Retrain Model</h4>
                  <p className="text-xs text-muted-foreground mt-1">Automatically refit the IsolationForest model when new CSVs are uploaded.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-secondary peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

            </div>
          </div>

          {/* Notifications */}
          <div className="glass-card rounded-xl border border-border p-6 shadow-sm">
            <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
              <Bell className="h-5 w-5 text-yellow-500" /> Alert Routing
            </h2>
            <div className="space-y-4">
              
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <h4 className="font-medium">Email Digest</h4>
                    <p className="text-xs text-muted-foreground">Receive daily summary of detected anomalies.</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-secondary rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border">
                <div className="flex items-center gap-3">
                  <Smartphone className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <h4 className="font-medium">Critical Push Notifications</h4>
                    <p className="text-xs text-muted-foreground">Immediate alerts for Severity=High anomalies.</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" />
                  <div className="w-11 h-6 bg-secondary rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

            </div>
          </div>

          {/* API Keys */}
          <div className="glass-card rounded-xl border border-border p-6 shadow-sm">
            <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
              <Key className="h-5 w-5 text-green-500" /> Developer API Access
            </h2>
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">Use this key to ingest data via external REST endpoints instead of the CSV UI.</p>
              
              <div className="flex items-center gap-3 mt-4">
                <div className="relative flex-1">
                  <input 
                    type="password" 
                    readOnly 
                    value="sk_live_x8F2k9Lp1mNvBc4TzQwEr" 
                    className="w-full bg-muted/50 border border-border text-foreground px-4 py-2.5 rounded-lg focus:outline-none"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground font-medium">Production</div>
                </div>
                <button className="px-4 py-2.5 bg-secondary hover:bg-secondary/80 text-foreground font-medium rounded-lg transition flex items-center gap-2">
                  <RefreshCw className="h-4 w-4" /> Revoke
                </button>
              </div>
            </div>
          </div>

          {/* Save Action */}
          <div className="flex justify-end pt-4">
            <button 
              onClick={handleSave}
              className="px-6 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-lg shadow-lg shadow-primary/20 transition flex items-center gap-2"
            >
              {saved ? <><CheckCircle2 className="h-5 w-5"/> Saved Successfully</> : "Save Preferences"}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
