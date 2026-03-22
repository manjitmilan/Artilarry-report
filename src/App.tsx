import { useState, useEffect } from 'react';
import { JsonInput } from './components/JsonInput';
import { Dashboard } from './components/Dashboard';
import { Sidebar } from './components/Sidebar';
import { ArtilleryReport } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { Menu } from 'lucide-react';
import { cn } from './lib/utils';

export default function App() {
  const [reports, setReports] = useState<ArtilleryReport[]>([]);
  const [selectedReportIndex, setSelectedReportIndex] = useState<number | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleReportLoaded = (newReport: ArtilleryReport) => {
    setReports(prev => {
      const updated = [...prev, newReport];
      setSelectedReportIndex(updated.length - 1);
      return updated;
    });
  };

  const removeReport = (index: number) => {
    setReports(prev => {
      const updated = prev.filter((_, i) => i !== index);
      if (selectedReportIndex === index) {
        setSelectedReportIndex(updated.length > 0 ? 0 : null);
      } else if (selectedReportIndex !== null && selectedReportIndex > index) {
        setSelectedReportIndex(selectedReportIndex - 1);
      }
      return updated;
    });
  };

  const selectedReport = selectedReportIndex !== null ? reports[selectedReportIndex] : null;

  return (
    <div className="flex h-screen bg-zinc-50 selection:bg-indigo-100 selection:text-indigo-900 overflow-hidden">
      <Sidebar
        reports={reports}
        selectedReportIndex={selectedReportIndex}
        onSelectReport={setSelectedReportIndex}
        onAddReport={() => setSelectedReportIndex(null)}
        onRemoveReport={removeReport}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      <main className="flex-1 flex flex-col min-w-0 relative overflow-y-auto">
        {!isSidebarOpen && (
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="fixed top-4 left-4 z-50 p-2 bg-white border border-zinc-200 rounded-xl shadow-lg text-zinc-500 hover:text-indigo-600 transition-all"
          >
            <Menu size={20} />
          </button>
        )}

        <div className="flex-1">
          <AnimatePresence mode="wait">
            {!selectedReport ? (
              <motion.div
                key="input"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="h-full flex flex-col justify-center"
              >
                <JsonInput onReportLoaded={handleReportLoaded} />
              </motion.div>
            ) : (
              <motion.div
                key={selectedReportIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                <Dashboard 
                  report={selectedReport} 
                  onBack={() => setSelectedReportIndex(null)} 
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <footer className="py-8 text-center text-zinc-400 text-xs font-medium uppercase tracking-widest bg-white border-t border-zinc-100 shrink-0">
          Artillery Performance Analyzer &copy; {new Date().getFullYear()} &bull; Created by Manjit
        </footer>
      </main>
    </div>
  );
}
