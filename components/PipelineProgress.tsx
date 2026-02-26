"use client";

import type { PipelineStep, PipelineProgress as PipelineProgressType } from "@/lib/types";

const STEPS: { key: PipelineStep; label: string; icon: string }[] = [
  { key: "requirement_analysis", label: "Requirement Analysis", icon: "📋" },
  { key: "architecture_research", label: "Architecture Research", icon: "🔍" },
  { key: "diagram_generation", label: "Diagram Generation", icon: "📐" },
  { key: "deep_analysis", label: "Deep Analysis", icon: "🧠" },
  { key: "effort_estimation", label: "Effort Estimation", icon: "⏱️" },
];

interface PipelineProgressProps {
  progress: Record<PipelineStep, PipelineProgressType>;
}

export default function PipelineProgress({ progress }: PipelineProgressProps) {
  return (
    <div className="w-full max-w-3xl mx-auto mt-8">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Analysis Progress</h3>
        <div className="space-y-1">
          {STEPS.map((step, index) => {
            const stepProgress = progress[step.key];
            const status = stepProgress?.status || "pending";
            const isLast = index === STEPS.length - 1;

            return (
              <div key={step.key} className="flex items-start gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`
                      w-10 h-10 rounded-full flex items-center justify-center text-lg
                      transition-all duration-500
                      ${status === "completed"
                        ? "bg-emerald-100 ring-2 ring-emerald-500"
                        : status === "in_progress"
                        ? "bg-brand-100 ring-2 ring-brand-500 animate-pulse-slow"
                        : status === "error"
                        ? "bg-red-100 ring-2 ring-red-500"
                        : "bg-gray-100 ring-1 ring-gray-200"
                      }
                    `}
                  >
                    {status === "completed" ? (
                      <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" strokeWidth="2.5" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                    ) : status === "in_progress" ? (
                      <svg className="w-5 h-5 text-brand-600 animate-spin" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : status === "error" ? (
                      <svg className="w-5 h-5 text-red-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    ) : (
                      <span className="text-sm">{step.icon}</span>
                    )}
                  </div>
                  {!isLast && (
                    <div
                      className={`w-0.5 h-8 transition-colors duration-500 ${
                        status === "completed" ? "bg-emerald-300" : "bg-gray-200"
                      }`}
                    />
                  )}
                </div>
                <div className="pt-2 pb-4">
                  <p
                    className={`text-sm font-medium transition-colors ${
                      status === "completed"
                        ? "text-emerald-700"
                        : status === "in_progress"
                        ? "text-brand-700"
                        : status === "error"
                        ? "text-red-700"
                        : "text-gray-400"
                    }`}
                  >
                    {step.label}
                  </p>
                  {stepProgress?.message && (
                    <p className="text-xs text-gray-500 mt-0.5">{stepProgress.message}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
