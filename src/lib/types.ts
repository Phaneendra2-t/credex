export type UseCase = "coding" | "writing" | "data" | "research" | "mixed";

export type ToolId =
  | "cursor"
  | "github_copilot"
  | "claude"
  | "chatgpt"
  | "anthropic_api"
  | "openai_api"
  | "gemini"
  | "windsurf";

export interface ToolEntry {
  toolId: ToolId;
  enabled: boolean;
  plan: string;
  monthlySpend: number;
  seats: number;
}

export interface AuditFormState {
  teamSize: number;
  useCase: UseCase;
  tools: ToolEntry[];
}

export interface ToolRecommendation {
  toolId: ToolId;
  toolName: string;
  currentSpend: number;
  recommendedSpend: number;
  monthlySavings: number;
  action: string;
  reason: string;
  credexEligible: boolean;
}

export interface AuditResult {
  id: string;
  recommendations: ToolRecommendation[];
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  tier: "high" | "moderate" | "optimal";
  summaryContext: string;
  auditedAt: string;
  publicPayload: PublicAuditPayload;
}

export interface PublicAuditPayload {
  teamSize: number;
  useCase: UseCase;
  recommendations: Omit<ToolRecommendation, "credexEligible">[];
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  tier: "high" | "moderate" | "optimal";
}

export interface LeadPayload {
  email: string;
  companyName?: string;
  role?: string;
  teamSize?: number;
  auditId: string;
  monthlySavings: number;
  website?: string; // honeypot
}
