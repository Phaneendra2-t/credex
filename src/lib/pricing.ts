/**
 * Retail list prices — every value traced in PRICING_DATA.md
 * Verified: 2026-05-21 (submission week)
 */

export const PRICING = {
  cursor: {
    hobby: 0,
    pro: 20,
    business: 40,
    enterprise: 0, // custom — audit uses user-reported spend
  },
  github_copilot: {
    free: 0,
    individual: 10,
    pro_plus: 39,
    business: 19,
    enterprise: 39,
  },
  claude: {
    free: 0,
    pro: 20,
    max_5x: 100,
    max_20x: 200,
    team: 25, // monthly billing per seat
    team_premium: 125,
    enterprise: 0,
    api_direct: 0,
  },
  chatgpt: {
    plus: 20,
    team: 25,
    enterprise: 0,
    api_direct: 0,
  },
  anthropic_api: {
    api_direct: 0,
  },
  openai_api: {
    api_direct: 0,
  },
  gemini: {
    pro: 19.99,
    ultra: 249.99,
    api: 0,
  },
  windsurf: {
    free: 0,
    pro: 20,
    teams: 40,
    enterprise: 0,
  },
} as const;

export const TOOL_LABELS: Record<string, string> = {
  cursor: "Cursor",
  github_copilot: "GitHub Copilot",
  claude: "Claude",
  chatgpt: "ChatGPT",
  anthropic_api: "Anthropic API",
  openai_api: "OpenAI API",
  gemini: "Gemini",
  windsurf: "Windsurf",
};

export const PLAN_OPTIONS: Record<string, { value: string; label: string }[]> = {
  cursor: [
    { value: "hobby", label: "Hobby (Free)" },
    { value: "pro", label: "Pro ($20/mo)" },
    { value: "business", label: "Business ($40/user/mo)" },
    { value: "enterprise", label: "Enterprise (Custom)" },
  ],
  github_copilot: [
    { value: "free", label: "Free" },
    { value: "individual", label: "Pro ($10/mo)" },
    { value: "pro_plus", label: "Pro+ ($39/mo)" },
    { value: "business", label: "Business ($19/user/mo)" },
    { value: "enterprise", label: "Enterprise ($39/user/mo)" },
  ],
  claude: [
    { value: "free", label: "Free" },
    { value: "pro", label: "Pro ($20/mo)" },
    { value: "max_5x", label: "Max 5x ($100/mo)" },
    { value: "max_20x", label: "Max 20x ($200/mo)" },
    { value: "team", label: "Team ($25/seat/mo)" },
    { value: "team_premium", label: "Team Premium ($125/seat/mo)" },
    { value: "enterprise", label: "Enterprise (Custom)" },
    { value: "api_direct", label: "API Direct (Usage)" },
  ],
  chatgpt: [
    { value: "plus", label: "Plus ($20/mo)" },
    { value: "team", label: "Business/Team ($25/user/mo)" },
    { value: "enterprise", label: "Enterprise (Custom)" },
    { value: "api_direct", label: "API Direct (Usage)" },
  ],
  anthropic_api: [{ value: "api_direct", label: "API Direct (Usage)" }],
  openai_api: [{ value: "api_direct", label: "API Direct (Usage)" }],
  gemini: [
    { value: "pro", label: "Google AI Pro ($19.99/mo)" },
    { value: "ultra", label: "Google AI Ultra ($249.99/mo)" },
    { value: "api", label: "API (Usage)" },
  ],
  windsurf: [
    { value: "free", label: "Free" },
    { value: "pro", label: "Pro ($20/mo)" },
    { value: "teams", label: "Teams ($40/user/mo)" },
    { value: "enterprise", label: "Enterprise (Custom)" },
  ],
};

export function retailMonthly(
  toolId: keyof typeof PRICING,
  plan: string,
  seats: number
): number {
  const table = PRICING[toolId] as Record<string, number>;
  const unit = table[plan] ?? 0;
  if (unit === 0) return 0;

  const perSeatPlans = new Set([
    "business",
    "enterprise",
    "team",
    "team_premium",
    "teams",
    "individual",
    "pro_plus",
  ]);

  if (perSeatPlans.has(plan) || plan.includes("team") || plan === "business") {
    return unit * Math.max(seats, 1);
  }
  return unit;
}
