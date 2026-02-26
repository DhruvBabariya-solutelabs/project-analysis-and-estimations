export interface AnalysisRequest {
  requirements: string;
}

export type PipelineStep =
  | "requirement_analysis"
  | "architecture_research"
  | "diagram_generation"
  | "deep_analysis"
  | "effort_estimation";

export interface PipelineProgress {
  step: PipelineStep;
  status: "pending" | "in_progress" | "completed" | "error";
  message?: string;
}

export interface RequirementAnalysis {
  projectType: string;
  summary: string;
  techStackNeeds: string[];
  complexityLevel: "Low" | "Medium" | "High";
  keyModules: ModuleInfo[];
  dependencies: string[];
  constraints: string[];
  assumptions: string[];
}

export interface ModuleInfo {
  name: string;
  description: string;
  priority: "High" | "Medium" | "Low";
}

export interface ArchitectureResearch {
  selectedArchitecture: string;
  justification: string;
  alternatives: ArchitectureOption[];
  patterns: string[];
  bestPractices: string[];
}

export interface ArchitectureOption {
  name: string;
  pros: string[];
  cons: string[];
  suitability: "High" | "Medium" | "Low";
}

export interface ArchitectureDiagram {
  mermaidCode: string;
  description: string;
}

export interface DeepAnalysis {
  components: ComponentAnalysis[];
  designDecisions: DesignDecision[];
  scalabilityConsiderations: string[];
  securityConsiderations: string[];
  performanceConsiderations: string[];
}

export interface ComponentAnalysis {
  name: string;
  responsibility: string;
  technology: string;
  interfaces: string[];
  dependencies: string[];
}

export interface DesignDecision {
  decision: string;
  rationale: string;
  tradeoffs: string;
}

export interface EffortEstimation {
  modules: ModuleEstimate[];
  totalHours: number;
  totalDays: number;
  teamSize: number;
  timelineWeeks: number;
  overallComplexity: "Low" | "Medium" | "High";
  assumptions: string[];
  risks: string[];
}

export interface ModuleEstimate {
  module: string;
  tasks: string[];
  estimatedHours: number;
  complexity: "Low" | "Medium" | "High";
  dependencies: string[];
}

export interface AnalysisResult {
  requirementAnalysis: RequirementAnalysis;
  architectureResearch: ArchitectureResearch;
  architectureDiagram: ArchitectureDiagram;
  deepAnalysis: DeepAnalysis;
  effortEstimation: EffortEstimation;
}

export interface StreamEvent {
  type: "progress" | "step_result" | "error" | "complete";
  step?: PipelineStep;
  status?: "in_progress" | "completed" | "error";
  message?: string;
  data?: unknown;
}
