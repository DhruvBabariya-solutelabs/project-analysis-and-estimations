"use client";

import { useState } from "react";
import type { AnalysisResult } from "@/lib/types";
import { generateMarkdown } from "@/lib/pdfExport";

interface ExportButtonProps {
  result: AnalysisResult;
}

export default function ExportButton({ result }: ExportButtonProps) {
  const [exporting, setExporting] = useState(false);

  const exportMarkdown = () => {
    const md = generateMarkdown(result);
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "project-analysis.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = async () => {
    setExporting(true);
    try {
      const { jsPDF } = await import("jspdf");
      const autoTable = (await import("jspdf-autotable")).default;
      const doc = new jsPDF();

      const PAGE_WIDTH = 210;
      const MARGIN = 20;
      const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
      const PAGE_BOTTOM = 275;

      const { requirementAnalysis: req, architectureResearch: arch, deepAnalysis: deep, effortEstimation: effort } = result;

      let y = 20;

      function checkPage(needed: number) {
        if (y + needed > PAGE_BOTTOM) {
          doc.addPage();
          y = 20;
        }
      }

      function sectionTitle(title: string) {
        checkPage(20);
        y += 6;
        doc.setFontSize(15);
        doc.setTextColor(76, 110, 245);
        doc.text(title, MARGIN, y);
        y += 2;
        doc.setDrawColor(76, 110, 245);
        doc.setLineWidth(0.5);
        doc.line(MARGIN, y, MARGIN + CONTENT_WIDTH, y);
        y += 8;
      }

      function subTitle(title: string) {
        checkPage(14);
        doc.setFontSize(11);
        doc.setTextColor(33, 37, 41);
        doc.text(title, MARGIN, y);
        y += 6;
      }

      function bodyText(text: string, indent = 0) {
        doc.setFontSize(9);
        doc.setTextColor(60, 60, 60);
        const wrapped = doc.splitTextToSize(text, CONTENT_WIDTH - indent);
        for (const line of wrapped) {
          checkPage(5);
          doc.text(line, MARGIN + indent, y);
          y += 4.5;
        }
      }

      function bulletItem(text: string, indent = 5) {
        doc.setFontSize(9);
        doc.setTextColor(60, 60, 60);
        const wrapped = doc.splitTextToSize(text, CONTENT_WIDTH - indent - 4);
        for (let i = 0; i < wrapped.length; i++) {
          checkPage(5);
          if (i === 0) {
            doc.text("\u2022", MARGIN + indent, y);
          }
          doc.text(wrapped[i], MARGIN + indent + 4, y);
          y += 4.5;
        }
      }

      function labelValue(label: string, value: string) {
        checkPage(6);
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(`${label}: `, MARGIN + 5, y);
        const labelWidth = doc.getTextWidth(`${label}: `);
        doc.setTextColor(33, 37, 41);
        doc.text(value, MARGIN + 5 + labelWidth, y);
        y += 5;
      }

      // ── Title ──
      doc.setFontSize(22);
      doc.setTextColor(33, 37, 41);
      doc.text("Project Analysis Report", MARGIN, y);
      y += 6;
      doc.setFontSize(9);
      doc.setTextColor(140, 140, 140);
      doc.text(`Generated: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`, MARGIN, y);
      y += 4;
      doc.setDrawColor(200);
      doc.setLineWidth(0.3);
      doc.line(MARGIN, y, MARGIN + CONTENT_WIDTH, y);
      y += 8;

      // ── 1. Executive Summary ──
      sectionTitle("Executive Summary");

      doc.setFillColor(245, 247, 252);
      checkPage(42);
      doc.roundedRect(MARGIN, y - 2, CONTENT_WIDTH, 40, 2, 2, "F");

      const summaryItems = [
        ["Project Type", req.projectType],
        ["Complexity", req.complexityLevel],
        ["Architecture", arch.selectedArchitecture],
        ["Total Effort", `${effort.totalHours} hours (${effort.totalDays} days)`],
        ["Team Size", `${effort.teamSize} developers`],
        ["Timeline", `${effort.timelineWeeks} weeks`],
      ];
      doc.setFontSize(9);
      for (const [label, value] of summaryItems) {
        doc.setTextColor(100, 100, 100);
        doc.text(`${label}:`, MARGIN + 5, y + 3);
        doc.setTextColor(33, 37, 41);
        doc.text(value, MARGIN + 45, y + 3);
        y += 6;
      }
      y += 6;

      // ── 2. Project Summary ──
      sectionTitle("Project Summary");
      bodyText(req.summary);
      y += 4;

      // ── Tech Stack ──
      subTitle("Recommended Tech Stack");
      const techChunks: string[][] = [];
      for (let i = 0; i < req.techStackNeeds.length; i += 4) {
        techChunks.push(req.techStackNeeds.slice(i, i + 4));
      }
      for (const chunk of techChunks) {
        checkPage(6);
        doc.setFontSize(9);
        doc.setTextColor(60, 60, 60);
        doc.text(chunk.join("  |  "), MARGIN + 5, y);
        y += 5;
      }
      y += 4;

      // ── Key Modules ──
      subTitle("Key Modules");
      autoTable(doc, {
        startY: y,
        head: [["#", "Module", "Description", "Priority"]],
        body: req.keyModules.map((m, i) => [
          `${i + 1}`,
          m.name,
          m.description,
          m.priority,
        ]),
        theme: "striped",
        headStyles: { fillColor: [76, 110, 245], fontSize: 8, cellPadding: 3 },
        bodyStyles: { fontSize: 8, cellPadding: 2.5 },
        columnStyles: {
          0: { cellWidth: 8 },
          1: { cellWidth: 35 },
          3: { cellWidth: 18 },
        },
        margin: { left: MARGIN, right: MARGIN },
        tableWidth: CONTENT_WIDTH,
      });
      y = ((doc as unknown as Record<string, { finalY: number }>).lastAutoTable?.finalY) ?? y + 10;
      y += 4;

      // ── Dependencies & Constraints ──
      if (req.dependencies.length > 0 || req.constraints.length > 0) {
        if (req.dependencies.length > 0) {
          subTitle("External Dependencies");
          for (const dep of req.dependencies) {
            bulletItem(dep);
          }
          y += 2;
        }
        if (req.constraints.length > 0) {
          subTitle("Constraints");
          for (const c of req.constraints) {
            bulletItem(c);
          }
          y += 2;
        }
        if (req.assumptions.length > 0) {
          subTitle("Assumptions");
          for (const a of req.assumptions) {
            bulletItem(a);
          }
          y += 2;
        }
      }

      // ── 3. Architecture ──
      sectionTitle("Recommended Architecture");
      doc.setFontSize(12);
      doc.setTextColor(76, 110, 245);
      checkPage(10);
      doc.text(arch.selectedArchitecture, MARGIN, y);
      y += 7;
      bodyText(arch.justification);
      y += 4;

      // Design Patterns
      if (arch.patterns.length > 0) {
        subTitle("Design Patterns");
        bodyText(arch.patterns.join("  |  "), 5);
        y += 2;
      }

      // Best Practices
      if (arch.bestPractices.length > 0) {
        subTitle("Best Practices");
        for (const bp of arch.bestPractices) {
          bulletItem(bp);
        }
        y += 2;
      }

      // ── 4. Architecture Comparison ──
      sectionTitle("Architecture Comparison");
      for (const alt of arch.alternatives) {
        checkPage(30);
        doc.setFontSize(10);
        doc.setTextColor(33, 37, 41);
        doc.text(`${alt.name}`, MARGIN + 2, y);
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(`  (Suitability: ${alt.suitability})`, MARGIN + 2 + doc.getTextWidth(alt.name) + 2, y);
        y += 5;

        doc.setFontSize(8);
        doc.setTextColor(34, 139, 34);
        doc.text("Pros:", MARGIN + 5, y);
        y += 4;
        for (const p of alt.pros) {
          checkPage(5);
          doc.setTextColor(60, 60, 60);
          doc.text(`+ ${p}`, MARGIN + 10, y);
          y += 4;
        }
        y += 1;

        doc.setTextColor(200, 50, 50);
        doc.text("Cons:", MARGIN + 5, y);
        y += 4;
        for (const c of alt.cons) {
          checkPage(5);
          doc.setTextColor(60, 60, 60);
          doc.text(`- ${c}`, MARGIN + 10, y);
          y += 4;
        }
        y += 4;
      }

      // ── 5. Component Breakdown ──
      sectionTitle("Component Breakdown");
      for (const comp of deep.components) {
        checkPage(30);
        doc.setFontSize(10);
        doc.setTextColor(33, 37, 41);
        doc.text(comp.name, MARGIN + 2, y);
        y += 5;

        bodyText(comp.responsibility, 5);
        y += 1;
        labelValue("Technology", comp.technology);
        if (comp.interfaces.length > 0) {
          labelValue("Interfaces", comp.interfaces.join(", "));
        }
        if (comp.dependencies.length > 0) {
          labelValue("Dependencies", comp.dependencies.join(", "));
        }
        y += 4;
      }

      // ── 6. Design Decisions ──
      sectionTitle("Design Decisions");
      for (let i = 0; i < deep.designDecisions.length; i++) {
        const dd = deep.designDecisions[i];
        checkPage(20);

        doc.setFontSize(10);
        doc.setTextColor(33, 37, 41);
        doc.text(`${i + 1}. ${dd.decision}`, MARGIN + 2, y);
        y += 5;

        doc.setFontSize(9);
        doc.setTextColor(80, 80, 80);
        doc.text("Rationale:", MARGIN + 5, y);
        y += 4;
        bodyText(dd.rationale, 8);
        y += 1;

        doc.setFontSize(9);
        doc.setTextColor(80, 80, 80);
        doc.text("Trade-offs:", MARGIN + 5, y);
        y += 4;
        bodyText(dd.tradeoffs, 8);
        y += 4;
      }

      // ── 7. Architecture Considerations ──
      sectionTitle("Architecture Considerations");

      subTitle("Scalability");
      for (const s of deep.scalabilityConsiderations) {
        bulletItem(s);
      }
      y += 3;

      subTitle("Security");
      for (const s of deep.securityConsiderations) {
        bulletItem(s);
      }
      y += 3;

      subTitle("Performance");
      for (const s of deep.performanceConsiderations) {
        bulletItem(s);
      }
      y += 3;

      // ── 8. Effort Estimation ──
      sectionTitle("Effort Estimation");

      // Summary row
      checkPage(20);
      doc.setFillColor(245, 247, 252);
      doc.roundedRect(MARGIN, y - 2, CONTENT_WIDTH, 14, 2, 2, "F");
      doc.setFontSize(9);
      const estSummary = [
        `Total: ${effort.totalHours}h`,
        `Days: ${effort.totalDays}`,
        `Team: ${effort.teamSize}`,
        `Timeline: ${effort.timelineWeeks} wks`,
        `Complexity: ${effort.overallComplexity}`,
      ];
      doc.setTextColor(33, 37, 41);
      doc.text(estSummary.join("    |    "), MARGIN + 5, y + 5);
      y += 18;

      // Modules table
      autoTable(doc, {
        startY: y,
        head: [["Module", "Hours", "Complexity", "Key Tasks"]],
        body: effort.modules.map((m) => [
          m.module,
          `${m.estimatedHours}h`,
          m.complexity,
          m.tasks.slice(0, 3).join("; "),
        ]),
        foot: [["Total", `${effort.totalHours}h`, effort.overallComplexity, ""]],
        theme: "grid",
        headStyles: { fillColor: [76, 110, 245], fontSize: 8, cellPadding: 3 },
        bodyStyles: { fontSize: 8, cellPadding: 2.5 },
        footStyles: { fillColor: [240, 240, 245], textColor: [33, 37, 41], fontStyle: "bold", fontSize: 8 },
        columnStyles: {
          0: { cellWidth: 35 },
          1: { cellWidth: 18 },
          2: { cellWidth: 22 },
        },
        margin: { left: MARGIN, right: MARGIN },
        tableWidth: CONTENT_WIDTH,
      });
      y = ((doc as unknown as Record<string, { finalY: number }>).lastAutoTable?.finalY) ?? y + 10;
      y += 6;

      // Assumptions
      if (effort.assumptions.length > 0) {
        subTitle("Estimation Assumptions");
        for (const a of effort.assumptions) {
          bulletItem(a);
        }
        y += 2;
      }

      // Risks
      if (effort.risks.length > 0) {
        subTitle("Project Risks");
        for (const r of effort.risks) {
          bulletItem(r);
        }
        y += 2;
      }

      // ── Footer on every page ──
      const pageCount = doc.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(7);
        doc.setTextColor(180, 180, 180);
        doc.text(
          `AI Project Analysis Report  —  Page ${i} of ${pageCount}`,
          PAGE_WIDTH / 2,
          290,
          { align: "center" }
        );
      }

      doc.save("project-analysis.pdf");
    } catch (err) {
      console.error("PDF export error:", err);
      alert("Failed to export PDF. Try downloading as Markdown instead.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={exportMarkdown}
        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium
                   text-gray-700 bg-white border border-gray-200 rounded-xl
                   hover:bg-gray-50 hover:border-gray-300 transition-colors"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
        </svg>
        Export Markdown
      </button>
      <button
        onClick={exportPDF}
        disabled={exporting}
        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium
                   text-white bg-brand-600 rounded-xl
                   hover:bg-brand-700 transition-colors
                   disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {exporting ? (
          <>
            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Generating...
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Export PDF
          </>
        )}
      </button>
    </div>
  );
}
