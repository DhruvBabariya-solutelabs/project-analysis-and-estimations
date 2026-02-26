"use client";

import { useState } from "react";
import type { AnalysisResult } from "@/lib/types";
import ArchitectureDiagram from "./ArchitectureDiagram";
import EstimationTable from "./EstimationTable";
import ExportButton from "./ExportButton";

interface AnalysisResultsProps {
  result: AnalysisResult;
}

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-1 px-2 py-1 text-xs text-gray-500 
                 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
      title="Copy to clipboard"
    >
      {copied ? (
        <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
      ) : (
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
        </svg>
      )}
    </button>
  );
}

function ComplexityBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    Low: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    Medium: "bg-amber-50 text-amber-700 ring-amber-200",
    High: "bg-red-50 text-red-700 ring-red-200",
  };
  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ring-1 ${colors[level] || colors.Medium}`}>
      {level}
    </span>
  );
}

export default function AnalysisResults({ result }: AnalysisResultsProps) {
  const { requirementAnalysis: req, architectureResearch: arch, deepAnalysis: deep, effortEstimation: effort } = result;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header with Export */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analysis Complete</h2>
          <p className="text-sm text-gray-500 mt-1">Full project breakdown and estimation</p>
        </div>
        <ExportButton result={result} />
      </div>

      {/* Executive Summary */}
      <div className="bg-gradient-to-br from-brand-600 to-indigo-700 rounded-2xl p-8 text-white shadow-xl shadow-brand-600/20">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold">Executive Summary</h3>
          <CopyBtn text={`${req.projectType} | ${req.complexityLevel} Complexity | ${arch.selectedArchitecture} | ${effort.totalHours}h estimated`} />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-sm text-white/70">Project Type</p>
            <p className="text-lg font-bold mt-1">{req.projectType}</p>
          </div>
          <div>
            <p className="text-sm text-white/70">Complexity</p>
            <p className="text-lg font-bold mt-1">{req.complexityLevel}</p>
          </div>
          <div>
            <p className="text-sm text-white/70">Architecture</p>
            <p className="text-lg font-bold mt-1">{arch.selectedArchitecture}</p>
          </div>
          <div>
            <p className="text-sm text-white/70">Estimated Effort</p>
            <p className="text-lg font-bold mt-1">{effort.totalHours}h / {effort.timelineWeeks} wks</p>
          </div>
        </div>
      </div>

      {/* Project Summary */}
      <Section title="Project Summary" icon="doc" copyText={req.summary}>
        <p className="text-gray-700 leading-relaxed">{req.summary}</p>
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-semibold text-gray-800 mb-3">Recommended Tech Stack</h4>
            <div className="flex flex-wrap gap-2">
              {req.techStackNeeds.map((tech, i) => (
                <span key={i} className="px-3 py-1 bg-brand-50 text-brand-700 rounded-full text-xs font-medium">
                  {tech}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-800 mb-3">External Dependencies</h4>
            <div className="flex flex-wrap gap-2">
              {req.dependencies.map((dep, i) => (
                <span key={i} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                  {dep}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6">
          <h4 className="text-sm font-semibold text-gray-800 mb-3">Key Modules</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {req.keyModules.map((mod, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-6 h-6 rounded-md bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{mod.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{mod.description}</p>
                  <div className="mt-1.5">
                    <ComplexityBadge level={mod.priority} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* Architecture Recommendation */}
      <Section
        title="Recommended Architecture"
        icon="arch"
        copyText={`${arch.selectedArchitecture}\n\n${arch.justification}`}
      >
        <div className="flex items-center gap-3 mb-4">
          <span className="px-4 py-1.5 bg-brand-600 text-white rounded-full text-sm font-semibold">
            {arch.selectedArchitecture}
          </span>
        </div>
        <p className="text-gray-700 leading-relaxed">{arch.justification}</p>

        <div className="mt-6">
          <h4 className="text-sm font-semibold text-gray-800 mb-3">Architecture Comparison</h4>
          <div className="space-y-4">
            {arch.alternatives.map((alt, i) => (
              <div key={i} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium text-gray-900">{alt.name}</span>
                  <ComplexityBadge level={alt.suitability} />
                </div>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="font-semibold text-emerald-700 mb-1">Pros</p>
                    <ul className="space-y-1 text-gray-600">
                      {alt.pros.map((p, j) => (
                        <li key={j} className="flex gap-1.5">
                          <span className="text-emerald-500">+</span> {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-red-700 mb-1">Cons</p>
                    <ul className="space-y-1 text-gray-600">
                      {alt.cons.map((c, j) => (
                        <li key={j} className="flex gap-1.5">
                          <span className="text-red-400">-</span> {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-semibold text-gray-800 mb-2">Design Patterns</h4>
            <div className="flex flex-wrap gap-2">
              {arch.patterns.map((p, i) => (
                <span key={i} className="px-2.5 py-1 bg-violet-50 text-violet-700 rounded-lg text-xs font-medium">
                  {p}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-800 mb-2">Best Practices</h4>
            <ul className="space-y-1">
              {arch.bestPractices.map((bp, i) => (
                <li key={i} className="text-xs text-gray-600 flex items-start gap-2">
                  <span className="text-brand-500 mt-0.5">•</span> {bp}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* Architecture Diagram */}
      <ArchitectureDiagram diagram={result.architectureDiagram} />

      {/* Component Breakdown */}
      <Section title="Component Breakdown" icon="puzzle">
        <div className="space-y-4">
          {deep.components.map((comp, i) => (
            <div key={i} className="p-5 bg-gray-50 rounded-xl border border-gray-100">
              <h4 className="font-semibold text-gray-900 mb-2">{comp.name}</h4>
              <p className="text-sm text-gray-600 mb-3">{comp.responsibility}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="font-semibold text-gray-700">Technology:</span>
                  <span className="ml-1 text-gray-600">{comp.technology}</span>
                </div>
                <div>
                  <span className="font-semibold text-gray-700">Interfaces:</span>
                  <span className="ml-1 text-gray-600">{comp.interfaces.join(", ")}</span>
                </div>
                <div>
                  <span className="font-semibold text-gray-700">Dependencies:</span>
                  <span className="ml-1 text-gray-600">{comp.dependencies.join(", ")}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Design Decisions */}
        <div className="mt-8">
          <h4 className="text-sm font-semibold text-gray-800 mb-4">Design Decisions</h4>
          <div className="space-y-4">
            {deep.designDecisions.map((dd, i) => (
              <div key={i} className="p-4 bg-amber-50/50 border border-amber-100 rounded-xl">
                <p className="font-medium text-gray-900 text-sm">{dd.decision}</p>
                <p className="text-xs text-gray-600 mt-1"><strong>Rationale:</strong> {dd.rationale}</p>
                <p className="text-xs text-gray-500 mt-1"><strong>Trade-offs:</strong> {dd.tradeoffs}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Considerations */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <ConsiderationList title="Scalability" items={deep.scalabilityConsiderations} color="blue" />
          <ConsiderationList title="Security" items={deep.securityConsiderations} color="red" />
          <ConsiderationList title="Performance" items={deep.performanceConsiderations} color="emerald" />
        </div>
      </Section>

      {/* Effort Estimation */}
      <EstimationTable estimation={effort} />
    </div>
  );
}

function Section({
  title,
  icon,
  copyText,
  children,
}: {
  title: string;
  icon: string;
  copyText?: string;
  children: React.ReactNode;
}) {
  const iconMap: Record<string, React.ReactNode> = {
    doc: (
      <svg className="w-4 h-4 text-blue-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
      </svg>
    ),
    arch: (
      <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 7.125C2.25 6.504 2.754 6 3.375 6h6c.621 0 1.125.504 1.125 1.125v3.75c0 .621-.504 1.125-1.125 1.125h-6a1.125 1.125 0 01-1.125-1.125v-3.75zM14.25 8.625c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v8.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 01-1.125-1.125v-8.25zM3.75 16.125c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v2.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 01-1.125-1.125v-2.25z" />
      </svg>
    ),
    puzzle: (
      <svg className="w-4 h-4 text-purple-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 6.087c0-.355.186-.676.401-.959.221-.29.349-.634.349-1.003 0-1.036-1.007-1.875-2.25-1.875s-2.25.84-2.25 1.875c0 .369.128.713.349 1.003.215.283.401.604.401.959v0a.64.64 0 01-.657.643 48.39 48.39 0 01-4.163-.3c.186 1.613.293 3.25.315 4.907a.656.656 0 01-.658.663v0c-.355 0-.676-.186-.959-.401a1.647 1.647 0 00-1.003-.349c-1.036 0-1.875 1.007-1.875 2.25s.84 2.25 1.875 2.25c.369 0 .713-.128 1.003-.349.283-.215.604-.401.959-.401v0c.31 0 .555.26.532.57a48.039 48.039 0 01-.642 5.056c1.518.19 3.058.309 4.616.354a.64.64 0 00.657-.643v0c0-.355-.186-.676-.401-.959a1.647 1.647 0 01-.349-1.003c0-1.035 1.008-1.875 2.25-1.875 1.243 0 2.25.84 2.25 1.875 0 .369-.128.713-.349 1.003-.215.283-.4.604-.4.959v0c0 .333.277.599.61.58a48.1 48.1 0 005.427-.63 48.05 48.05 0 00.582-4.717.532.532 0 00-.533-.57v0c-.355 0-.676.186-.959.401-.29.221-.634.349-1.003.349-1.035 0-1.875-1.007-1.875-2.25s.84-2.25 1.875-2.25c.37 0 .713.128 1.003.349.283.215.604.401.959.401v0a.656.656 0 00.658-.663 48.422 48.422 0 00-.37-5.36c-1.886.342-3.81.574-5.766.689a.578.578 0 01-.61-.58v0z" />
      </svg>
    ),
  };

  const bgMap: Record<string, string> = {
    doc: "bg-blue-100",
    arch: "bg-indigo-100",
    puzzle: "bg-purple-100",
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
      <div className="px-8 py-5 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg ${bgMap[icon] || "bg-gray-100"} flex items-center justify-center`}>
            {iconMap[icon] || null}
          </div>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>
        {copyText && <CopyBtn text={copyText} />}
      </div>
      <div className="p-8">{children}</div>
    </div>
  );
}

function ConsiderationList({ title, items, color }: { title: string; items: string[]; color: string }) {
  const dotColors: Record<string, string> = {
    blue: "text-blue-500",
    red: "text-red-500",
    emerald: "text-emerald-500",
  };

  return (
    <div>
      <h5 className="text-sm font-semibold text-gray-800 mb-2">{title}</h5>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="text-xs text-gray-600 flex items-start gap-2">
            <span className={`${dotColors[color] || "text-gray-400"} mt-0.5`}>•</span>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
