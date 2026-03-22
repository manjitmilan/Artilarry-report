import React from 'react';
import { FileJson, ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { ArtilleryReport } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarProps {
  reports: ArtilleryReport[];
  selectedReportIndex: number | null;
  onSelectReport: (index: number) => void;
  onAddReport: () => void;
  onRemoveReport: (index: number) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  reports,
  selectedReportIndex,
  onSelectReport,
  onAddReport,
  onRemoveReport,
  isOpen,
  setIsOpen
}) => {
  return (
    <motion.div
      initial={false}
      animate={{ width: isOpen ? 280 : 0 }}
      className={cn(
        "relative h-screen bg-zinc-900 text-zinc-400 flex flex-col border-r border-zinc-800 overflow-hidden shrink-0",
        !isOpen && "border-none"
      )}
    >
      <div className="p-4 flex items-center justify-between border-b border-zinc-800 shrink-0">
        <div className="flex items-center gap-2 text-white font-bold overflow-hidden whitespace-nowrap">
          <FileJson className="shrink-0" size={20} />
          <span>Reports</span>
        </div>
        <button
          onClick={onAddReport}
          className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
          title="Add new report"
        >
          <Plus size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {reports.map((report, index) => (
          <div
            key={index}
            className={cn(
              "group flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all",
              selectedReportIndex === index 
                ? "bg-indigo-600 text-white" 
                : "hover:bg-zinc-800 hover:text-zinc-200"
            )}
            onClick={() => onSelectReport(index)}
          >
            <FileJson size={16} className="shrink-0" />
            <span className="text-sm truncate flex-1">
              {report.name || `Report ${index + 1}`}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemoveReport(index);
              }}
              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-zinc-700 rounded transition-all"
            >
              <X size={14} />
            </button>
          </div>
        ))}
        {reports.length === 0 && (
          <div className="p-4 text-center text-xs text-zinc-600 italic">
            No reports loaded
          </div>
        )}
      </div>

      <div className="p-4 border-t border-zinc-800 text-[10px] uppercase tracking-widest text-zinc-600 font-bold shrink-0">
        Artillery Analyzer
      </div>

      {/* Toggle button that floats outside when closed */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "absolute top-1/2 -translate-y-1/2 -right-4 z-50 w-8 h-8 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center text-zinc-400 hover:text-white shadow-xl transition-all",
          !isOpen && "right-[-40px]"
        )}
      >
        {isOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </button>
    </motion.div>
  );
};
