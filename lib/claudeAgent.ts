import Anthropic from "@anthropic-ai/sdk";
import { searchWeb } from "./searchTool";
import { generateMermaidDiagram } from "./diagramGenerator";
import type {
  AnalysisResult,
  RequirementAnalysis,
  ArchitectureResearch,
  ArchitectureDiagram,
  DeepAnalysis,
  EffortEstimation,
  StreamEvent,
  PipelineStep,
} from "./types";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = "claude-sonnet-4-20250514";

type StreamWriter = (event: StreamEvent) => void;

function emitProgress(
  writer: StreamWriter,
  step: PipelineStep,
  status: "in_progress" | "completed" | "error",
  message?: string
) {
  writer({ type: "progress", step, status, message });
}

function emitResult(writer: StreamWriter, step: PipelineStep, data: unknown) {
  writer({ type: "step_result", step, data });
}

export async function validateRequirements(text: string): Promise<{ valid: boolean; reason: string }> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 256,
    system: `You are a strict input validator for a software project analysis tool. Your ONLY job is to determine whether the user's input describes a software/technology project that can be analyzed for architecture and effort estimation.

Reply with ONLY a JSON object: {"valid": true} or {"valid": false, "reason": "brief explanation"}

Mark as VALID if the input describes:
- A software application, system, platform, tool, or website to be built
- Technical project requirements, features, or specifications
- Even brief or vague project ideas (e.g. "build a todo app" is valid)

Mark as INVALID if the input is:
- General conversation, greetings, or questions (e.g. "hello", "how are you", "what is AI")
- Non-project topics like recipes, jokes, stories, essays, math problems
- Random text, gibberish, or spam
- Requests unrelated to software development`,
    messages: [{ role: "user", content: text }],
  });

  const raw = response.content.find((b) => b.type === "text")?.text || "";
  try {
    const braceStart = raw.indexOf("{");
    const braceEnd = raw.lastIndexOf("}");
    if (braceStart !== -1 && braceEnd !== -1) {
      const parsed = JSON.parse(raw.slice(braceStart, braceEnd + 1));
      return {
        valid: !!parsed.valid,
        reason: parsed.reason || "The input does not appear to describe a software project.",
      };
    }
  } catch {
    // fall through
  }
  return { valid: true, reason: "" };
}

async function callClaude(systemPrompt: string, userPrompt: string): Promise<string> {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  });

  const textBlock = response.content.find((b) => b.type === "text");
  return textBlock ? textBlock.text : "";
}

function extractJSON<T>(text: string): T {
  const jsonMatch = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
  const raw = jsonMatch ? jsonMatch[1] : text;

  const braceStart = raw.indexOf("{");
  const braceEnd = raw.lastIndexOf("}");
  if (braceStart !== -1 && braceEnd !== -1) {
    return JSON.parse(raw.slice(braceStart, braceEnd + 1));
  }

  return JSON.parse(raw);
}

// ── Step 1: Requirement Analysis ──────────────────────────────────────

async function analyzeRequirements(
  requirements: string,
  writer: StreamWriter
): Promise<RequirementAnalysis> {
  emitProgress(writer, "requirement_analysis", "in_progress", "Parsing and analyzing requirements...");

  const systemPrompt = `You are a senior software architect and project analyst. Analyze project requirements and produce a structured analysis. You MUST respond with ONLY a valid JSON object (wrapped in a code block) with this exact schema:

{
  "projectType": "string - e.g. 'Web Application', 'Mobile App', 'SaaS Platform', etc.",
  "summary": "string - 2-3 sentence project summary",
  "techStackNeeds": ["array of recommended technologies"],
  "complexityLevel": "Low | Medium | High",
  "keyModules": [
    {
      "name": "module name",
      "description": "what it does",
      "priority": "High | Medium | Low"
    }
  ],
  "dependencies": ["external dependencies or integrations"],
  "constraints": ["identified constraints"],
  "assumptions": ["assumptions made during analysis"]
}

Provide thorough analysis with at least 4-8 key modules. Be specific and practical.`;

  const result = await callClaude(systemPrompt, `Analyze these project requirements:\n\n${requirements}`);

  try {
    const analysis = extractJSON<RequirementAnalysis>(result);
    emitProgress(writer, "requirement_analysis", "completed", "Requirements analyzed successfully");
    emitResult(writer, "requirement_analysis", analysis);
    return analysis;
  } catch {
    emitProgress(writer, "requirement_analysis", "error", "Failed to parse analysis");
    throw new Error("Failed to parse requirement analysis from Claude response");
  }
}

// ── Step 2: Architecture Research ─────────────────────────────────────

async function researchArchitecture(
  requirements: string,
  analysis: RequirementAnalysis,
  writer: StreamWriter
): Promise<ArchitectureResearch> {
  emitProgress(writer, "architecture_research", "in_progress", "Researching architecture patterns...");

  const searchQuery = `best software architecture for ${analysis.projectType} ${analysis.techStackNeeds.slice(0, 3).join(" ")}`;
  const searchResults = await searchWeb(searchQuery);

  const searchContext = searchResults
    .map((r) => `**${r.title}**\n${r.snippet}\nSource: ${r.url}`)
    .join("\n\n");

  const systemPrompt = `You are a senior software architect. Based on the project requirements, prior analysis, and research findings, recommend the best architecture. You MUST respond with ONLY a valid JSON object (wrapped in a code block) with this exact schema:

{
  "selectedArchitecture": "string - name of the chosen architecture pattern",
  "justification": "string - detailed paragraph explaining why this architecture was chosen",
  "alternatives": [
    {
      "name": "architecture name",
      "pros": ["advantage 1", "advantage 2"],
      "cons": ["disadvantage 1", "disadvantage 2"],
      "suitability": "High | Medium | Low"
    }
  ],
  "patterns": ["design patterns to use, e.g. Repository Pattern, CQRS, etc."],
  "bestPractices": ["best practices to follow"]
}

Provide at least 3 alternative architectures for comparison. Be thorough and specific.`;

  const userPrompt = `## Project Requirements
${requirements}

## Prior Analysis
- Project Type: ${analysis.projectType}
- Complexity: ${analysis.complexityLevel}
- Tech Stack: ${analysis.techStackNeeds.join(", ")}
- Key Modules: ${analysis.keyModules.map((m) => m.name).join(", ")}

## Architecture Research Findings
${searchContext}

Based on all of the above, recommend the best architecture.`;

  const result = await callClaude(systemPrompt, userPrompt);

  try {
    const research = extractJSON<ArchitectureResearch>(result);
    emitProgress(writer, "architecture_research", "completed", "Architecture research complete");
    emitResult(writer, "architecture_research", research);
    return research;
  } catch {
    emitProgress(writer, "architecture_research", "error", "Failed to parse research");
    throw new Error("Failed to parse architecture research from Claude response");
  }
}

// ── Step 3: Architecture Diagram ──────────────────────────────────────

async function generateDiagram(
  analysis: RequirementAnalysis,
  research: ArchitectureResearch,
  writer: StreamWriter
): Promise<ArchitectureDiagram> {
  emitProgress(writer, "diagram_generation", "in_progress", "Generating architecture diagram...");

  const baseDiagram = generateMermaidDiagram(analysis, research);

  const systemPrompt = `You are a senior software architect creating a DETAILED Mermaid.js architecture diagram. Respond with ONLY a JSON object (in a code block):

{
  "mermaidCode": "the mermaid code",
  "description": "what the diagram shows"
}

STRICT SYNTAX RULES:
1. Start with: graph TB
2. Use subgraph GROUPID["Group Title"] ... end to group related components
3. Every node MUST have a quoted label: NODEID["Label Text"]
4. Database nodes: NODEID[("Database Name")]
5. Node IDs: ONLY alphanumeric characters (no underscores, hyphens, or spaces)
6. Connections MUST go between individual nodes using --> (NOT between subgraphs)
7. Add connection labels where helpful: A -->|"sends data"| B
8. DO NOT use classDef, class, style, click, or ::: syntax — NO styling at all
9. DO NOT nest subgraphs inside other subgraphs
10. DO NOT include triple-backtick fences inside the mermaidCode value

ARCHITECTURE DIAGRAM REQUIREMENTS — the diagram MUST include:
- A "Client Layer" subgraph with user-facing entry points (web app, mobile, admin)
- A "Security / API Gateway" subgraph with auth, rate limiting, routing
- A "Business Services" subgraph with the actual project modules/services
- A "Data Layer" subgraph with databases, caches, search indexes
- An "External Services" subgraph with third-party integrations (email, payments, storage, etc.)
- Individual arrows from each service to its specific data stores
- Individual arrows from each service to the external services it uses
- Arrows showing the full request flow: Client -> Gateway -> Auth -> Services -> Data
- At least 20-25 nodes total across all subgraphs

EXAMPLE of the CORRECT level of detail:
graph TB
    subgraph CLIENTS["Client Layer"]
        WEB["Web Application"]
        MOBILE["Mobile App"]
        ADMINUI["Admin Panel"]
    end
    subgraph GATEWAY["API Gateway"]
        LB["Load Balancer"]
        APIGW["API Gateway"]
        AUTHN["Authentication"]
        RATE["Rate Limiter"]
    end
    subgraph SERVICES["Business Services"]
        USRSVC["User Service"]
        ORDSVC["Order Service"]
        PAYSVC["Payment Service"]
        NOTIFSVC["Notification Service"]
        SEARCHSVC["Search Service"]
    end
    subgraph DATALAYER["Data Layer"]
        PGDB[("PostgreSQL")]
        REDIS[("Redis Cache")]
        ELASTIC[("Elasticsearch")]
        S3["Object Storage"]
    end
    subgraph EXTERNAL["External Services"]
        STRIPE["Stripe Payments"]
        SENDGRID["Email Provider"]
        FCM["Push Notifications"]
        CDN["CDN"]
    end
    WEB --> LB
    MOBILE --> LB
    ADMINUI --> LB
    LB --> APIGW
    APIGW --> RATE
    RATE --> AUTHN
    AUTHN --> USRSVC
    AUTHN --> ORDSVC
    AUTHN --> PAYSVC
    AUTHN --> SEARCHSVC
    USRSVC --> PGDB
    USRSVC --> REDIS
    ORDSVC --> PGDB
    ORDSVC --> REDIS
    PAYSVC --> PGDB
    PAYSVC --> STRIPE
    SEARCHSVC --> ELASTIC
    NOTIFSVC --> SENDGRID
    NOTIFSVC --> FCM
    ORDSVC --> NOTIFSVC
    USRSVC --> S3
    WEB --> CDN`;

  const moduleList = analysis.keyModules
    .slice(0, 8)
    .map((m) => `${m.name} (${m.description})`)
    .join("; ");

  const userPrompt = `Create a DETAILED architecture diagram for:
- Project Type: ${analysis.projectType}
- Architecture Style: ${research.selectedArchitecture}
- Key Modules: ${moduleList}
- Design Patterns: ${research.patterns.slice(0, 5).join(", ")}
- Tech Stack: ${analysis.techStackNeeds.slice(0, 6).join(", ")}

Requirements for the diagram:
1. Show ALL project modules as individual service nodes in the Business Services layer
2. Show specific databases and caches by name (e.g. PostgreSQL, Redis, MongoDB)
3. Show specific external services (e.g. Stripe, SendGrid, AWS S3)
4. Draw individual arrows showing which service talks to which data store
5. Draw individual arrows showing which service calls which external service
6. Show the full request path from clients through gateway/auth down to services and data
7. Include 20-28 nodes total for a comprehensive diagram`;

  const result = await callClaude(systemPrompt, userPrompt);

  try {
    const diagram = extractJSON<ArchitectureDiagram>(result);
    if (!diagram.mermaidCode || diagram.mermaidCode.trim().length === 0) {
      diagram.mermaidCode = baseDiagram;
    }
    // Strip any classDef/class/style lines Claude may have sneaked in
    diagram.mermaidCode = diagram.mermaidCode
      .split("\n")
      .filter((line) => {
        const trimmed = line.trim().toLowerCase();
        return (
          !trimmed.startsWith("classdef ") &&
          !trimmed.startsWith("class ") &&
          !trimmed.startsWith("style ") &&
          !trimmed.startsWith("click ")
        );
      })
      .join("\n");

    emitProgress(writer, "diagram_generation", "completed", "Diagram generated");
    emitResult(writer, "diagram_generation", diagram);
    return diagram;
  } catch {
    const fallback: ArchitectureDiagram = {
      mermaidCode: baseDiagram,
      description: `Architecture diagram for ${analysis.projectType} using ${research.selectedArchitecture}`,
    };
    emitProgress(writer, "diagram_generation", "completed", "Diagram generated (using base template)");
    emitResult(writer, "diagram_generation", fallback);
    return fallback;
  }
}

// ── Step 4: Deep Analysis ─────────────────────────────────────────────

async function performDeepAnalysis(
  requirements: string,
  analysis: RequirementAnalysis,
  research: ArchitectureResearch,
  writer: StreamWriter
): Promise<DeepAnalysis> {
  emitProgress(writer, "deep_analysis", "in_progress", "Performing deep architecture analysis...");

  const systemPrompt = `You are a senior solutions architect providing a deep analysis of system architecture. You MUST respond with ONLY a valid JSON object (wrapped in a code block) with this exact schema:

{
  "components": [
    {
      "name": "component name",
      "responsibility": "what this component does",
      "technology": "recommended technology/framework",
      "interfaces": ["API endpoints or interfaces it exposes"],
      "dependencies": ["other components it depends on"]
    }
  ],
  "designDecisions": [
    {
      "decision": "what was decided",
      "rationale": "why this decision was made",
      "tradeoffs": "what tradeoffs are involved"
    }
  ],
  "scalabilityConsiderations": ["scalability point 1", "scalability point 2"],
  "securityConsiderations": ["security point 1", "security point 2"],
  "performanceConsiderations": ["performance point 1", "performance point 2"]
}

Provide at least 5 components, 4 design decisions, and 3 items for each consideration list.`;

  const userPrompt = `## Requirements
${requirements}

## Analysis
- Project Type: ${analysis.projectType}
- Complexity: ${analysis.complexityLevel}
- Modules: ${analysis.keyModules.map((m) => `${m.name}: ${m.description}`).join("\n  ")}

## Architecture
- Selected: ${research.selectedArchitecture}
- Justification: ${research.justification}
- Patterns: ${research.patterns.join(", ")}

Provide a deep architectural analysis.`;

  const result = await callClaude(systemPrompt, userPrompt);

  try {
    const deep = extractJSON<DeepAnalysis>(result);
    emitProgress(writer, "deep_analysis", "completed", "Deep analysis complete");
    emitResult(writer, "deep_analysis", deep);
    return deep;
  } catch {
    emitProgress(writer, "deep_analysis", "error", "Failed to parse deep analysis");
    throw new Error("Failed to parse deep analysis from Claude response");
  }
}

// ── Step 5: Effort Estimation ─────────────────────────────────────────

async function estimateEffort(
  requirements: string,
  analysis: RequirementAnalysis,
  research: ArchitectureResearch,
  deepAnalysis: DeepAnalysis,
  writer: StreamWriter
): Promise<EffortEstimation> {
  emitProgress(writer, "effort_estimation", "in_progress", "Estimating project effort...");

  const systemPrompt = `You are a senior project manager and technical lead experienced in software estimation. You MUST respond with ONLY a valid JSON object (wrapped in a code block) with this exact schema:

{
  "modules": [
    {
      "module": "module name",
      "tasks": ["task 1", "task 2"],
      "estimatedHours": 40,
      "complexity": "Low | Medium | High",
      "dependencies": ["dependency 1"]
    }
  ],
  "totalHours": 480,
  "totalDays": 60,
  "teamSize": 4,
  "timelineWeeks": 16,
  "overallComplexity": "Low | Medium | High",
  "assumptions": ["assumption 1", "assumption 2"],
  "risks": ["risk 1", "risk 2"]
}

Be realistic with estimates. Include setup, testing, deployment, and buffer time. Account for the full development lifecycle.`;

  const userPrompt = `## Requirements
${requirements}

## Project Analysis
- Type: ${analysis.projectType}
- Complexity: ${analysis.complexityLevel}
- Modules: ${analysis.keyModules.map((m) => `${m.name} (${m.priority} priority): ${m.description}`).join("\n  ")}

## Architecture
- Selected: ${research.selectedArchitecture}
- Components: ${deepAnalysis.components.map((c) => `${c.name}: ${c.responsibility}`).join("\n  ")}

## Design Patterns
${research.patterns.join(", ")}

Provide a detailed effort estimation breaking down by module.`;

  const result = await callClaude(systemPrompt, userPrompt);

  try {
    const estimation = extractJSON<EffortEstimation>(result);
    emitProgress(writer, "effort_estimation", "completed", "Effort estimation complete");
    emitResult(writer, "effort_estimation", estimation);
    return estimation;
  } catch {
    emitProgress(writer, "effort_estimation", "error", "Failed to parse estimation");
    throw new Error("Failed to parse effort estimation from Claude response");
  }
}

// ── Main Pipeline ─────────────────────────────────────────────────────

export async function runAnalysisPipeline(
  requirements: string,
  writer: StreamWriter
): Promise<AnalysisResult> {
  const reqAnalysis = await analyzeRequirements(requirements, writer);

  const archResearch = await researchArchitecture(requirements, reqAnalysis, writer);

  const diagram = await generateDiagram(reqAnalysis, archResearch, writer);

  const deep = await performDeepAnalysis(requirements, reqAnalysis, archResearch, writer);

  const estimation = await estimateEffort(requirements, reqAnalysis, archResearch, deep, writer);

  writer({ type: "complete", message: "Analysis pipeline complete" });

  return {
    requirementAnalysis: reqAnalysis,
    architectureResearch: archResearch,
    architectureDiagram: diagram,
    deepAnalysis: deep,
    effortEstimation: estimation,
  };
}
