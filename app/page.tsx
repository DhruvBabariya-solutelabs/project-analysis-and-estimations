"use client";

import { useState, useCallback, useRef } from "react";
import RequirementForm from "@/components/RequirementForm";
import PipelineProgress from "@/components/PipelineProgress";
import AnalysisResults from "@/components/AnalysisResults";
import type {
  AnalysisResult,
  PipelineStep,
  PipelineProgress as PipelineProgressType,
  StreamEvent,
} from "@/lib/types";

const INITIAL_PROGRESS: Record<PipelineStep, PipelineProgressType> = {
  requirement_analysis: { step: "requirement_analysis", status: "pending" },
  architecture_research: { step: "architecture_research", status: "pending" },
  diagram_generation: { step: "diagram_generation", status: "pending" },
  deep_analysis: { step: "deep_analysis", status: "pending" },
  effort_estimation: { step: "effort_estimation", status: "pending" },
};

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState<Record<PipelineStep, PipelineProgressType>>(INITIAL_PROGRESS);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const handleSubmit = useCallback(async (requirements: string) => {
    setIsLoading(true);
    setResult(null);
    setError(null);
    setProgress({ ...INITIAL_PROGRESS });

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requirements }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server error: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response stream available");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (!jsonStr) continue;

          try {
            const event: StreamEvent = JSON.parse(jsonStr);

            if (event.type === "progress" && event.step) {
              setProgress((prev) => ({
                ...prev,
                [event.step!]: {
                  step: event.step!,
                  status: event.status || "in_progress",
                  message: event.message,
                },
              }));
            }

            if (event.type === "complete" && event.data) {
              setIsLoading(false);
              setResult(event.data as AnalysisResult);
              setTimeout(() => {
                resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
              }, 300);
            }

            if (event.type === "error") {
              throw new Error(event.message || "Pipeline error");
            }
          } catch (parseErr) {
            if (parseErr instanceof SyntaxError) continue;
            throw parseErr;
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleReset = () => {
    setResult(null);
    setError(null);
    setProgress({ ...INITIAL_PROGRESS });
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Header */}
      <header className="border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-indigo-600 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" />
              </svg>
            </div>
            <span className="font-bold text-gray-900 text-lg">AI Project Analyst</span>
          </div>
          {result && (
            <button
              onClick={handleReset}
              className="text-sm text-gray-600 hover:text-gray-900 font-medium 
                         px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              New Analysis
            </button>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Hero Section */}
        {!result && !isLoading && (
          <div className="text-center mb-12 animate-fade-in">
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
              AI-Powered Project{" "}
              <span className="bg-gradient-to-r from-brand-600 to-indigo-600 bg-clip-text text-transparent">
                Analysis
              </span>
            </h1>
            <p className="mt-4 text-lg text-gray-500 max-w-2xl mx-auto">
              Enter your project requirements and let AI analyze architecture, generate diagrams,
              and estimate effort — all in one automated pipeline.
            </p>
            <div className="flex items-center justify-center gap-6 mt-8 text-sm text-gray-400">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-400" />
                Requirement Analysis
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
                Architecture Design
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                Diagram Generation
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Effort Estimation
              </span>
            </div>
          </div>
        )}

        {/* Requirement Form */}
        {!result && <RequirementForm onSubmit={handleSubmit} isLoading={isLoading} />}

        {/* Pipeline Progress */}
        {isLoading && <PipelineProgress progress={progress} />}

        {/* Error */}
        {error && (
          <div className="max-w-3xl mx-auto mt-8 p-6 bg-red-50 border border-red-200 rounded-2xl animate-fade-in">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
              <div>
                <p className="text-sm font-semibold text-red-800">Analysis Error</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
                <button
                  onClick={handleReset}
                  className="mt-3 text-sm font-medium text-red-700 hover:text-red-900 underline"
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div ref={resultRef}>
            <AnalysisResults result={result} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 mt-16">
        <div className="max-w-6xl mx-auto px-6 py-8 text-center text-xs text-gray-400">
          Built with Next.js, Anthropic Claude, and Mermaid.js
        </div>
      </footer>
    </div>
  );
}
