"use client";
import React, { useState, useRef } from "react";
import { UploadCloud } from "lucide-react";

export function UploadZone({ onUpload }: { onUpload: (file: File) => void }) {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onUpload(e.dataTransfer.files[0]);
    }
  };

  return (
    <div 
      className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
        dragActive ? "border-primary bg-primary/10" : "border-border bg-card/10 hover:bg-card/50"
      }`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input 
        ref={inputRef}
        type="file" 
        accept=".csv" 
        className="hidden" 
        onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} 
      />
      <div className="flex flex-col items-center justify-center gap-4">
        <div className="p-4 bg-primary/20 rounded-full text-primary shadow-lg shadow-primary/10">
          <UploadCloud className="h-8 w-8" />
        </div>
        <div>
          <p className="font-semibold text-lg text-foreground">Click to upload or drag & drop CSV</p>
          <p className="text-sm text-muted-foreground mt-1">Auto-detects schema and applies Machine Learning</p>
        </div>
      </div>
    </div>
  );
}
