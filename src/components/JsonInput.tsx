import React, { useState } from 'react';
import { Upload, FileJson, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { ArtilleryReport } from '../types';

interface JsonInputProps {
  onReportLoaded: (report: ArtilleryReport) => void;
}

export const JsonInput: React.FC<JsonInputProps> = ({ onReportLoaded }) => {
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleJson = (jsonString: string, name?: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.aggregate || !parsed.aggregate.counters) {
        throw new Error('Invalid Artillery report format. Missing aggregate data.');
      }
      const report = parsed as ArtilleryReport;
      if (name) report.name = name;
      onReportLoaded(report);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse JSON');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        handleJson(event.target.result as string, file.name);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          handleJson(event.target.result as string, file.name);
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto p-8"
    >
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 mb-2">Artillery Report Viewer</h1>
        <p className="text-zinc-500">Created by <span className="font-semibold text-indigo-600">Manjit</span>. Upload or paste your Artillery JSON report to visualize performance metrics.</p>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "relative border-2 border-dashed rounded-2xl p-12 transition-all duration-200 flex flex-col items-center justify-center gap-4 cursor-pointer",
          isDragging ? "border-indigo-500 bg-indigo-50/50" : "border-zinc-200 hover:border-zinc-300 bg-white"
        )}
      >
        <input
          type="file"
          accept=".json"
          onChange={handleFileUpload}
          className="absolute inset-0 opacity-0 cursor-pointer"
        />
        <div className="p-4 bg-indigo-50 rounded-full text-indigo-600">
          <Upload size={32} />
        </div>
        <div className="text-center">
          <p className="font-medium text-zinc-900">Click to upload or drag and drop</p>
          <p className="text-sm text-zinc-500">Artillery JSON report file</p>
        </div>
      </div>

      <div className="mt-8">
        <div className="flex items-center gap-2 mb-2 text-sm font-medium text-zinc-700">
          <FileJson size={16} />
          <span>Or paste JSON content below</span>
        </div>
        <textarea
          className="w-full h-48 p-4 rounded-xl border border-zinc-200 font-mono text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
          placeholder='{ "aggregate": { ... } }'
          onChange={(e) => handleJson(e.target.value)}
        />
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl flex items-start gap-3 text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p className="text-sm">{error}</p>
        </motion.div>
      )}
    </motion.div>
  );
};
