import type { AuditFormState, ToolId } from "./types";
import { PLAN_OPTIONS } from "./pricing";

const STORAGE_KEY = "credex-audit-form-v1";

export const DEFAULT_TOOLS: AuditFormState["tools"] = (
  Object.keys(PLAN_OPTIONS) as ToolId[]
).map((toolId) => ({
  toolId,
  enabled: false,
  plan: PLAN_OPTIONS[toolId][0].value,
  monthlySpend: 0,
  seats: 1,
}));

export const DEFAULT_FORM: AuditFormState = {
  teamSize: 5,
  useCase: "coding",
  tools: DEFAULT_TOOLS,
};

export function loadForm(): AuditFormState {
  if (typeof window === "undefined") return DEFAULT_FORM;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_FORM;
    const parsed = JSON.parse(raw) as AuditFormState;
    const mergedTools = DEFAULT_TOOLS.map((def) => {
      const saved = parsed.tools?.find((t) => t.toolId === def.toolId);
      return saved ? { ...def, ...saved } : def;
    });
    return {
      teamSize: parsed.teamSize ?? DEFAULT_FORM.teamSize,
      useCase: parsed.useCase ?? DEFAULT_FORM.useCase,
      tools: mergedTools,
    };
  } catch {
    return DEFAULT_FORM;
  }
}

export function saveForm(form: AuditFormState): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
}
