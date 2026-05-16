import { nanoid } from "nanoid";
import { retailMonthly, TOOL_LABELS, PRICING } from "../pricing";
import type {
  AuditFormState,
  AuditResult,
  ToolEntry,
  ToolRecommendation,
  UseCase,
} from "../types";

function round(n: number): number {
  return Math.round(n * 100) / 100;
}

function codingAssistants(entries: ToolEntry[]): ToolEntry[] {
  return entries.filter(
    (e) =>
      e.enabled &&
      ["cursor", "github_copilot", "windsurf"].includes(e.toolId)
  );
}

function chatSubscriptions(entries: ToolEntry[]): ToolEntry[] {
  return entries.filter(
    (e) =>
      e.enabled &&
      ["claude", "chatgpt", "gemini"].includes(e.toolId) &&
      !e.plan.includes("api")
  );
}

function auditCursor(
  entry: ToolEntry,
  teamSize: number,
  useCase: UseCase
): ToolRecommendation | null {
  const spend = entry.monthlySpend;
  const seats = Math.max(entry.seats, 1);
  const retail = retailMonthly("cursor", entry.plan, seats);

  if (entry.plan === "hobby" && spend > 0) {
    return rec(entry, spend, spend, "Keep Hobby", "You report spend on a free tier — verify usage billing.");
  }

  if (entry.plan === "business" && teamSize <= 2 && seats <= 2) {
    const alt = PRICING.cursor.pro * seats;
    const savings = Math.max(0, spend - alt);
    if (savings >= 20) {
      return rec(
        entry,
        spend,
        alt,
        "Downgrade to Cursor Pro",
        `Business ($40×${seats}=$${retail}/mo) fits teams needing SSO; at ${teamSize} people Pro ($20×${seats}=$${alt}/mo) covers the same coding workflow.`
      );
    }
  }

  if (entry.plan === "pro" && teamSize >= 5 && seats >= 5) {
    const alt = PRICING.cursor.business * seats;
    if (spend < alt * 0.9) {
      return rec(entry, spend, spend, "Keep Pro (underpriced vs Business)", "Your reported spend is below Business list — you may already have a discount.");
    }
    return rec(
      entry,
      spend,
      alt,
      "Consider Cursor Business",
      `At ${seats} seats, Business ($${alt}/mo) adds centralized billing & SSO vs ${seats}× Pro ($${spend}/mo).`
    );
  }

  if (useCase !== "coding" && useCase !== "mixed" && entry.plan !== "hobby") {
    const savings = Math.max(0, spend - PRICING.cursor.hobby);
    if (savings > 15) {
      return rec(
        entry,
        spend,
        0,
        "Cancel or downgrade Cursor",
        `Primary use case is ${useCase}; a dedicated coding IDE subscription is likely unused.`
      );
    }
  }

  if (spend > retail * 1.15 && retail > 0) {
    return rec(
      entry,
      spend,
      retail,
      "Negotiate or align to list price",
      `You pay $${spend}/mo vs $${retail}/mo list — check annual billing (~20% off) or unused seats.`
    );
  }

  return optimal(entry, spend);
}

function auditCopilot(
  entry: ToolEntry,
  teamSize: number,
  useCase: UseCase,
  hasCursor: boolean
): ToolRecommendation | null {
  const spend = entry.monthlySpend;
  const seats = Math.max(entry.seats, 1);

  if (hasCursor && useCase === "coding" && entry.plan !== "free") {
    const savings = spend;
    if (savings >= 10) {
      return rec(
        entry,
        spend,
        0,
        "Cancel Copilot (Cursor covers IDE AI)",
        `Cursor + Copilot overlap for IDE autocomplete; drop Copilot to save $${round(savings)}/mo for a ${teamSize}-person ${useCase} team.`
      );
    }
  }

  if (entry.plan === "pro_plus" && teamSize === 1) {
    const alt = PRICING.github_copilot.individual;
    const savings = spend - alt;
    if (savings >= 15) {
      return rec(
        entry,
        spend,
        alt,
        "Downgrade to Copilot Pro",
        `Pro+ ($39) targets power users; solo ${useCase} work rarely needs 5× premium requests vs Pro ($10).`
      );
    }
  }

  if (entry.plan === "business" && teamSize <= 2) {
    const alt = PRICING.github_copilot.individual * seats;
    const savings = spend - alt;
    if (savings >= 15) {
      return rec(
        entry,
        spend,
        alt,
        "Switch to Copilot Pro (individual)",
        `Business ($19×${seats}) includes org policies; under 3 users, individual Pro ($10×${seats}) is $${round(savings)}/mo cheaper with same core completions.`
      );
    }
  }

  if (entry.plan === "enterprise" && teamSize < 50) {
    const alt = PRICING.github_copilot.business * seats;
    const savings = spend - alt;
    if (savings >= 20) {
      return rec(
        entry,
        spend,
        alt,
        "Right-size to Copilot Business",
        `Enterprise ($39/seat) adds Spark & 1000 premium requests; sub-50 eng teams often fit Business ($19/seat) — save $${round(savings)}/mo.`
      );
    }
  }

  return optimal(entry, spend);
}

function auditClaude(
  entry: ToolEntry,
  teamSize: number,
  useCase: UseCase,
  hasChatGPT: boolean
): ToolRecommendation | null {
  const spend = entry.monthlySpend;
  const seats = Math.max(entry.seats, 1);

  if (entry.plan === "team" && teamSize <= 2 && seats <= 2) {
    const alt = PRICING.claude.pro * seats;
    const savings = spend - alt;
    if (savings >= 10) {
      return rec(
        entry,
        spend,
        alt,
        "Move to Claude Pro",
        `Team ($25×${seats}=$${spend}) includes admin seats; 1–2 users get the same models on Pro ($20×${seats}) — save $${round(savings)}/mo.`
      );
    }
  }

  if (entry.plan === "team_premium" && teamSize < 10) {
    const alt = PRICING.claude.team * seats;
    const savings = spend - alt;
    if (savings >= 50) {
      return rec(
        entry,
        spend,
        alt,
        "Drop Team Premium tier",
        `Team Premium ($125/seat) is for heavy Cowork/Code users; standard Team ($25/seat) saves $${round(savings)}/mo at your size.`
      );
    }
  }

  if (entry.plan === "max_20x" && useCase !== "coding") {
    const alt = PRICING.claude.pro;
    const savings = spend - alt;
    if (savings >= 80) {
      return rec(
        entry,
        spend,
        alt,
        "Downgrade from Max 20x to Pro",
        `${useCase} workloads rarely need 20× Pro usage caps; Pro ($20) vs Max ($200) saves $${round(savings)}/mo.`
      );
    }
  }

  if (entry.plan === "max_5x" && teamSize > 1) {
    const alt = PRICING.claude.team * seats;
    if (spend > alt) {
      return rec(
        entry,
        spend,
        alt,
        "Switch solo Max seats to Team",
        `Multiple Max 5x ($100) personal subs → Team ($25/seat) centralizes $${round(spend - alt)}/mo savings for ${seats} users.`
      );
    }
  }

  if (hasChatGPT && entry.plan === "pro" && useCase === "writing") {
    return rec(
      entry,
      spend,
      0,
      "Pick one general chat subscription",
      `ChatGPT Plus + Claude Pro duplicate ${useCase} workflows; cancel one to save $${spend}/mo.`
    );
  }

  if (entry.plan === "api_direct" && spend > 500 && teamSize >= 3) {
    return rec(
      entry,
      spend,
      spend * 0.85,
      "Explore committed use / Credex credits",
      `At $${spend}/mo API spend, retail token rates ($3–$15/MTok) often beat ad-hoc; committed spend or marketplace credits typically yield 15–30% off.`
    );
  }

  return optimal(entry, spend);
}

function auditChatGPT(
  entry: ToolEntry,
  teamSize: number,
  hasClaude: boolean
): ToolRecommendation | null {
  const spend = entry.monthlySpend;
  const seats = Math.max(entry.seats, 1);

  if (entry.plan === "team" && teamSize <= 2) {
    const alt = PRICING.chatgpt.plus * seats;
    const savings = spend - alt;
    if (savings >= 10) {
      return rec(
        entry,
        spend,
        alt,
        "Use ChatGPT Plus instead of Business",
        `Business requires 2+ seats ($25×${seats}); solo/small teams get equivalent models on Plus ($20×${seats}) — save $${round(savings)}/mo.`
      );
    }
  }

  if (hasClaude && entry.plan === "plus") {
    return rec(
      entry,
      spend,
      0,
      "Consolidate with Claude",
      `Parallel Plus + Claude Pro subscriptions (~$${spend + 20}/mo combined) — standardize on one vendor.`
    );
  }

  if (entry.plan === "api_direct" && spend > 400) {
    return rec(
      entry,
      spend,
      spend * 0.85,
      "Batch API + committed capacity",
      `$${spend}/mo OpenAI API: Batch API (50% off) and reserved capacity often cut 15%+ vs on-demand GPT-4o pricing.`
    );
  }

  return optimal(entry, spend);
}

function auditApi(
  toolId: "anthropic_api" | "openai_api",
  entry: ToolEntry,
  teamSize: number
): ToolRecommendation | null {
  const spend = entry.monthlySpend;
  if (spend < 100) return optimal(entry, spend);

  const perDev = spend / Math.max(teamSize, 1);
  if (perDev > 150 && teamSize <= 10) {
    return rec(
      entry,
      spend,
      spend * 0.8,
      "Pool via Team plan or credits",
      `$${round(perDev)}/dev/mo API spend (${toolIdLabel(toolId)}) — ${teamSize}-person teams often save 20% via committed use or Credex credits vs on-demand.`
    );
  }

  if (spend >= 500) {
    return rec(
      entry,
      spend,
      spend * 0.75,
      "Switch partial workload to cached/batch pricing",
      `$${spend}/mo: prompt caching + batch jobs typically reduce effective $/MTok 25%+ (see vendor pricing pages).`
    );
  }

  return optimal(entry, spend);
}

function toolIdLabel(id: string): string {
  return id === "anthropic_api" ? "Anthropic" : "OpenAI";
}

function auditGemini(
  entry: ToolEntry,
  useCase: UseCase,
  hasClaude: boolean,
  hasChatGPT: boolean
): ToolRecommendation | null {
  const spend = entry.monthlySpend;

  if (entry.plan === "ultra" && useCase !== "mixed") {
    const alt = PRICING.gemini.pro;
    const savings = spend - alt;
    if (savings >= 100) {
      return rec(
        entry,
        spend,
        alt,
        "Downgrade to Google AI Pro",
        `Ultra ($249.99) targets Veo/Deep Think; ${useCase} work fits Pro ($19.99) — save $${round(savings)}/mo.`
      );
    }
  }

  if ((hasClaude || hasChatGPT) && entry.plan === "pro") {
    return rec(
      entry,
      spend,
      0,
      "Remove redundant Gemini Pro",
      `You already pay for Claude/ChatGPT chat; Gemini Pro duplicates general assistant spend ($${spend}/mo).`
    );
  }

  if (entry.plan === "api" && spend > 300) {
    return rec(
      entry,
      spend,
      spend * 0.85,
      "Use Batch API tier",
      `Gemini API Batch mode advertises 50% savings — applicable at $${spend}/mo volume.`
    );
  }

  return optimal(entry, spend);
}

function auditWindsurf(
  entry: ToolEntry,
  teamSize: number,
  hasCursor: boolean,
  useCase: UseCase
): ToolRecommendation | null {
  const spend = entry.monthlySpend;
  const seats = Math.max(entry.seats, 1);

  if (hasCursor && entry.plan !== "free") {
    return rec(
      entry,
      spend,
      0,
      "Cancel Windsurf (duplicate IDE)",
      `Cursor + Windsurf both bundle premium models; consolidating IDE spend recovers $${spend}/mo.`
    );
  }

  if (entry.plan === "teams" && teamSize <= 2) {
    const alt = PRICING.windsurf.pro * seats;
    const savings = spend - alt;
    if (savings >= 10) {
      return rec(
        entry,
        spend,
        alt,
        "Downgrade to Windsurf Pro",
        `Teams ($30×${seats}) vs Pro ($15×${seats}) — sub-3 users rarely need admin dashboard; save $${round(savings)}/mo.`
      );
    }
  }

  if (useCase !== "coding" && useCase !== "mixed" && spend > 0) {
    return rec(entry, spend, 0, "Cancel Windsurf", `Use case ${useCase} doesn't need an AI IDE ($${spend}/mo).`);
  }

  return optimal(entry, spend);
}

function rec(
  entry: ToolEntry,
  current: number,
  recommended: number,
  action: string,
  reason: string
): ToolRecommendation {
  const savings = Math.max(0, current - recommended);
  return {
    toolId: entry.toolId,
    toolName: TOOL_LABELS[entry.toolId] ?? entry.toolId,
    currentSpend: current,
    recommendedSpend: recommended,
    monthlySavings: round(savings),
    action,
    reason,
    credexEligible: savings >= 100 && entry.plan.includes("api"),
  };
}

function optimal(entry: ToolEntry, spend: number): ToolRecommendation {
  return {
    toolId: entry.toolId,
    toolName: TOOL_LABELS[entry.toolId] ?? entry.toolId,
    currentSpend: spend,
    recommendedSpend: spend,
    monthlySavings: 0,
    action: "No change",
    reason: "Plan and spend align with team size and use case.",
    credexEligible: false,
  };
}

export function runAudit(form: AuditFormState): AuditResult {
  const enabled = form.tools.filter((t) => t.enabled);
  const hasCursor = enabled.some((t) => t.toolId === "cursor" && t.plan !== "hobby");
  const hasClaude = enabled.some((t) => t.toolId === "claude" && !["free", "api_direct"].includes(t.plan));
  const hasChatGPT = enabled.some((t) => t.toolId === "chatgpt" && t.plan !== "api_direct");

  const recommendations: ToolRecommendation[] = [];

  for (const entry of enabled) {
    let r: ToolRecommendation | null = null;
    switch (entry.toolId) {
      case "cursor":
        r = auditCursor(entry, form.teamSize, form.useCase);
        break;
      case "github_copilot":
        r = auditCopilot(entry, form.teamSize, form.useCase, hasCursor);
        break;
      case "claude":
        r = auditClaude(entry, form.teamSize, form.useCase, hasChatGPT);
        break;
      case "chatgpt":
        r = auditChatGPT(entry, form.teamSize, hasClaude);
        break;
      case "anthropic_api":
      case "openai_api":
        r = auditApi(entry.toolId, entry, form.teamSize);
        break;
      case "gemini":
        r = auditGemini(entry, form.useCase, hasClaude, hasChatGPT);
        break;
      case "windsurf":
        r = auditWindsurf(entry, form.teamSize, hasCursor, form.useCase);
        break;
    }
    if (r) recommendations.push(r);
  }

  const totalMonthlySavings = round(
    recommendations.reduce((s, r) => s + r.monthlySavings, 0)
  );
  const totalAnnualSavings = round(totalMonthlySavings * 12);

  let tier: AuditResult["tier"] = "optimal";
  if (totalMonthlySavings >= 500) tier = "high";
  else if (totalMonthlySavings >= 100) tier = "moderate";

  const id = nanoid(12);

  const publicPayload = {
    teamSize: form.teamSize,
    useCase: form.useCase,
    recommendations: recommendations.map(({ credexEligible: _, ...rest }) => rest),
    totalMonthlySavings,
    totalAnnualSavings,
    tier,
  };

  const summaryContext = [
    `Team: ${form.teamSize}, use case: ${form.useCase}`,
    `Tools: ${enabled.map((t) => `${TOOL_LABELS[t.toolId]} (${t.plan}, $${t.monthlySpend}/mo)`).join("; ")}`,
    `Savings: $${totalMonthlySavings}/mo ($${totalAnnualSavings}/yr)`,
    recommendations
      .filter((r) => r.monthlySavings > 0)
      .map((r) => `${r.toolName}: ${r.action} — ${r.reason}`)
      .join(" | "),
  ].join("\n");

  return {
    id,
    recommendations,
    totalMonthlySavings,
    totalAnnualSavings,
    tier,
    summaryContext,
    auditedAt: new Date().toISOString(),
    publicPayload,
  };
}

// unused helpers kept for test imports
export { codingAssistants, chatSubscriptions };
