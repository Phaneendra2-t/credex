import { describe, it, expect } from "vitest";
import { runAudit } from "./engine";
import type { AuditFormState, ToolEntry } from "../types";

function baseForm(overrides: Partial<AuditFormState> = {}): AuditFormState {
  return {
    teamSize: 2,
    useCase: "coding",
    tools: [],
    ...overrides,
  };
}

function tool(
  toolId: ToolEntry["toolId"],
  plan: string,
  monthlySpend: number,
  seats = 1
): ToolEntry {
  return { toolId, enabled: true, plan, monthlySpend, seats };
}

describe("audit engine", () => {
  it("recommends Cursor Business → Pro for 2-person team", () => {
    const result = runAudit(
      baseForm({
        teamSize: 2,
        tools: [tool("cursor", "business", 80, 2)],
      })
    );
    const cursor = result.recommendations.find((r) => r.toolId === "cursor");
    expect(cursor?.monthlySavings).toBeGreaterThanOrEqual(20);
    expect(cursor?.action).toMatch(/Pro/i);
  });

  it("flags duplicate Cursor + Copilot for solo coding", () => {
    const result = runAudit(
      baseForm({
        teamSize: 1,
        tools: [
          tool("cursor", "pro", 20, 1),
          tool("github_copilot", "individual", 10, 1),
        ],
      })
    );
    const copilot = result.recommendations.find((r) => r.toolId === "github_copilot");
    expect(copilot?.monthlySavings).toBeGreaterThan(0);
  });

  it("recommends Claude Team → Pro for 2 seats", () => {
    const result = runAudit(
      baseForm({
        teamSize: 2,
        tools: [tool("claude", "team", 50, 2)],
      })
    );
    const claude = result.recommendations.find((r) => r.toolId === "claude");
    expect(claude?.monthlySavings).toBeGreaterThanOrEqual(10);
    expect(claude?.action).toMatch(/Pro/i);
  });

  it("returns optimal tier when spend is already right-sized", () => {
    const result = runAudit(
      baseForm({
        teamSize: 1,
        tools: [tool("cursor", "pro", 20, 1)],
      })
    );
    expect(result.totalMonthlySavings).toBe(0);
    expect(result.tier).toBe("optimal");
  });

  it("surfaces high tier and Credex path for large API spend", () => {
    const result = runAudit(
      baseForm({
        teamSize: 8,
        tools: [tool("anthropic_api", "api_direct", 2500, 8)],
      })
    );
    expect(result.totalMonthlySavings).toBeGreaterThanOrEqual(500);
    expect(result.tier).toBe("high");
    const api = result.recommendations.find((r) => r.toolId === "anthropic_api");
    expect(api?.monthlySavings).toBeGreaterThan(0);
  });

  it("recommends Gemini Ultra downgrade for writing use case", () => {
    const result = runAudit(
      baseForm({
        useCase: "writing",
        tools: [tool("gemini", "ultra", 249.99, 1)],
      })
    );
    const gemini = result.recommendations.find((r) => r.toolId === "gemini");
    expect(gemini?.monthlySavings).toBeGreaterThan(100);
  });
});
