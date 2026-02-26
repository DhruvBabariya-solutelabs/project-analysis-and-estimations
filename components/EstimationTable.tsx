"use client";

import type { EffortEstimation } from "@/lib/types";

interface EstimationTableProps {
  estimation: EffortEstimation;
}

function ComplexityBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    Low: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    Medium: "bg-amber-50 text-amber-700 ring-amber-200",
    High: "bg-red-50 text-red-700 ring-red-200",
  };

  return (
    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ${colors[level] || colors.Medium}`}>
      {level}
    </span>
  );
}

export default function EstimationTable({ estimation }: EstimationTableProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
      <div className="px-8 py-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
            <svg className="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Effort Estimation</h3>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-8 pb-4">
        <SummaryCard label="Total Hours" value={`${estimation.totalHours}h`} color="blue" />
        <SummaryCard label="Total Days" value={`${estimation.totalDays}d`} color="indigo" />
        <SummaryCard label="Team Size" value={`${estimation.teamSize}`} color="purple" />
        <SummaryCard label="Timeline" value={`${estimation.timelineWeeks} wks`} color="emerald" />
      </div>

      {/* Modules Table */}
      <div className="px-8 pb-8">
        <div className="overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="text-left px-4 py-3 font-semibold text-gray-700">Module</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-700">Key Tasks</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-700">Hours</th>
                <th className="text-center px-4 py-3 font-semibold text-gray-700">Complexity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {estimation.modules.map((mod, i) => (
                <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">{mod.module}</td>
                  <td className="px-4 py-3 text-gray-600">
                    <ul className="list-disc list-inside space-y-0.5">
                      {mod.tasks.map((task, j) => (
                        <li key={j} className="text-xs">{task}</li>
                      ))}
                    </ul>
                  </td>
                  <td className="px-4 py-3 text-center font-semibold text-gray-900">{mod.estimatedHours}h</td>
                  <td className="px-4 py-3 text-center">
                    <ComplexityBadge level={mod.complexity} />
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-gray-50 font-semibold">
                <td className="px-4 py-3 text-gray-900">Total</td>
                <td className="px-4 py-3"></td>
                <td className="px-4 py-3 text-center text-gray-900">{estimation.totalHours}h</td>
                <td className="px-4 py-3 text-center">
                  <ComplexityBadge level={estimation.overallComplexity} />
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Assumptions & Risks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {estimation.assumptions.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Assumptions</h4>
              <ul className="space-y-1">
                {estimation.assumptions.map((a, i) => (
                  <li key={i} className="text-xs text-gray-600 flex items-start gap-2">
                    <span className="text-brand-500 mt-0.5">•</span>
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {estimation.risks.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Risks</h4>
              <ul className="space-y-1">
                {estimation.risks.map((r, i) => (
                  <li key={i} className="text-xs text-gray-600 flex items-start gap-2">
                    <span className="text-red-400 mt-0.5">•</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, color }: { label: string; value: string; color: string }) {
  const bgColors: Record<string, string> = {
    blue: "bg-blue-50",
    indigo: "bg-indigo-50",
    purple: "bg-purple-50",
    emerald: "bg-emerald-50",
  };
  const textColors: Record<string, string> = {
    blue: "text-blue-700",
    indigo: "text-indigo-700",
    purple: "text-purple-700",
    emerald: "text-emerald-700",
  };

  return (
    <div className={`${bgColors[color]} rounded-xl p-4 text-center`}>
      <p className="text-xs font-medium text-gray-500 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${textColors[color]}`}>{value}</p>
    </div>
  );
}
