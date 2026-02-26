"use client";

import { useEffect, useState, useCallback } from "react";
import type { ArchitectureDiagram as DiagramType } from "@/lib/types";

interface ArchitectureDiagramProps {
  diagram: DiagramType;
}

export default function ArchitectureDiagram({ diagram }: ArchitectureDiagramProps) {
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!diagram.mermaidCode) return;

    let cancelled = false;
    setSvgContent(null);
    setError(null);
    setLoading(true);
    setZoom(1);

    async function render() {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          theme: "base",
          securityLevel: "loose",
          fontFamily: "Inter, sans-serif",
          themeVariables: {
            primaryColor: "#dbeafe",
            primaryTextColor: "#1e293b",
            primaryBorderColor: "#3b82f6",
            secondaryColor: "#f0fdf4",
            secondaryTextColor: "#1e293b",
            secondaryBorderColor: "#22c55e",
            tertiaryColor: "#fef3c7",
            tertiaryTextColor: "#1e293b",
            tertiaryBorderColor: "#f59e0b",
            lineColor: "#64748b",
            textColor: "#1e293b",
            mainBkg: "#dbeafe",
            nodeBorder: "#3b82f6",
            clusterBkg: "#f8fafc",
            clusterBorder: "#cbd5e1",
            titleColor: "#1e293b",
            edgeLabelBackground: "#ffffff",
            nodeTextColor: "#1e293b",
          },
          flowchart: {
            useMaxWidth: false,
            htmlLabels: true,
            curve: "basis",
            padding: 20,
            nodeSpacing: 50,
            rankSpacing: 80,
          },
        });

        if (cancelled) return;

        const id = `mermaid-${Date.now()}`;
        const { svg } = await mermaid.render(id, diagram.mermaidCode);

        if (cancelled) return;

        setSvgContent(svg);
        setLoading(false);
      } catch (err) {
        if (!cancelled) {
          console.error("Mermaid render error:", err);
          setError("Failed to render diagram. Showing raw code below.");
          setLoading(false);
        }
      }
    }

    render();
    return () => { cancelled = true; };
  }, [diagram.mermaidCode]);

  const zoomIn = useCallback(() => setZoom((z) => Math.min(z + 0.25, 3)), []);
  const zoomOut = useCallback(() => setZoom((z) => Math.max(z - 0.25, 0.5)), []);
  const zoomReset = useCallback(() => setZoom(1), []);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fade-in">
      <div className="px-8 py-5 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
            <svg className="w-4 h-4 text-violet-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Architecture Diagram</h3>
        </div>
        <div className="flex items-center gap-2">
          {svgContent && (
            <div className="flex items-center gap-1 mr-2">
              <button
                onClick={zoomOut}
                className="w-7 h-7 flex items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                title="Zoom out"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM13.5 10.5h-6" />
                </svg>
              </button>
              <button
                onClick={zoomReset}
                className="px-2 py-0.5 text-xs font-medium text-gray-500 hover:bg-gray-100 rounded-md transition-colors"
                title="Reset zoom"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                onClick={zoomIn}
                className="w-7 h-7 flex items-center justify-center rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                title="Zoom in"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607zM10.5 7.5v6m3-3h-6" />
                </svg>
              </button>
            </div>
          )}
          <CopyButton text={diagram.mermaidCode} label="Copy Mermaid" />
        </div>
      </div>
      <div className="p-8">
        {diagram.description && (
          <p className="text-sm text-gray-600 mb-6">{diagram.description}</p>
        )}
        <div
          className="mermaid-container bg-gray-50 rounded-xl overflow-auto"
          style={{ minHeight: "400px", maxHeight: "800px" }}
        >
          {loading && !error && (
            <div className="flex items-center justify-center h-[400px] gap-2 text-gray-400">
              <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Rendering diagram...
            </div>
          )}
          {svgContent && (
            <div
              className="p-6 flex justify-center"
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: "top center",
                transition: "transform 0.2s ease",
                minWidth: "fit-content",
              }}
              dangerouslySetInnerHTML={{ __html: svgContent }}
            />
          )}
        </div>
        {error && (
          <div className="mt-4">
            <p className="text-sm text-amber-600 mb-2">{error}</p>
            <pre className="bg-gray-900 text-gray-100 rounded-xl p-4 text-xs overflow-x-auto">
              <code>{diagram.mermaidCode}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium 
                 text-gray-600 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 
                 rounded-lg transition-colors"
    >
      {copied ? (
        <>
          <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
          Copied!
        </>
      ) : (
        <>
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9.75a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" />
          </svg>
          {label}
        </>
      )}
    </button>
  );
}
