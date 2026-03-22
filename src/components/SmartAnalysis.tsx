import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import Markdown from 'react-markdown';
import { Sparkles, Loader2, X, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ArtilleryReport } from '../types';

interface SmartAnalysisProps {
  report: ArtilleryReport;
}

export const SmartAnalysis: React.FC<SmartAnalysisProps> = ({ report }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const generateAnalysis = async () => {
    setIsLoading(true);
    setError(null);
    setIsOpen(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      
      // Prepare a condensed version of the report for the AI
      const summary = {
        totalRequests: report.aggregate.counters['http.requests'] || report.aggregate.counters['browser.http_requests'] || 0,
        vusers: report.aggregate.counters['vusers.created'] || 0,
        statusCodes: Object.entries(report.aggregate.counters)
          .filter(([key]) => key.includes('.codes.'))
          .map(([key, val]) => ({ code: key.split('.').pop(), count: val })),
        latencies: report.aggregate.summaries,
        scenarios: Object.entries(report.aggregate.summaries)
          .filter(([key]) => !key.includes('http.response_time') && !key.includes('browser.page.'))
          .map(([key, val]) => ({ name: key, median: val.median, p95: val.p95 }))
      };

      const prompt = `
        As a performance engineering expert, analyze this Artillery load test report summary:
        ${JSON.stringify(summary, null, 2)}

        Please provide:
        1. A high-level executive summary of the test results.
        2. Key performance bottlenecks or concerns (look for high latencies, non-2xx status codes, or discrepancies between scenarios).
        3. Actionable recommendations for improvement.
        4. An overall "Performance Grade" (A-F).

        Keep the tone professional, technical, and concise. Use Markdown formatting.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      setAnalysis(response.text || "No analysis generated.");
    } catch (err) {
      console.error("AI Analysis Error:", err);
      setError("Failed to generate AI analysis. Please check your connection or try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={generateAnalysis}
        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-200 group"
      >
        <Sparkles size={16} className="group-hover:animate-pulse" />
        <span>AI Smart Analysis</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-3xl max-h-[80vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-zinc-100 flex items-center justify-between bg-indigo-50/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-600 rounded-xl text-white">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-zinc-900">AI Performance Insights</h3>
                    <p className="text-xs text-indigo-600 font-medium">Powered by Gemini Flash (Free Tier)</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-white rounded-full transition-colors text-zinc-400 hover:text-zinc-600"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8">
                {isLoading ? (
                  <div className="h-64 flex flex-col items-center justify-center gap-4 text-zinc-500">
                    <Loader2 size={40} className="animate-spin text-indigo-600" />
                    <p className="font-medium animate-pulse">Analyzing metrics and identifying patterns...</p>
                  </div>
                ) : error ? (
                  <div className="p-6 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-4 text-red-700">
                    <AlertCircle size={24} className="shrink-0" />
                    <div>
                      <p className="font-bold">Analysis Failed</p>
                      <p className="text-sm opacity-90">{error}</p>
                    </div>
                  </div>
                ) : (
                  <div className="prose prose-zinc prose-indigo max-w-none">
                    <div className="markdown-body">
                      <Markdown>{analysis}</Markdown>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-zinc-100 bg-zinc-50 flex justify-end">
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-6 py-2 bg-white border border-zinc-200 rounded-xl text-sm font-bold text-zinc-700 hover:bg-zinc-100 transition-all"
                >
                  Close Insights
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
