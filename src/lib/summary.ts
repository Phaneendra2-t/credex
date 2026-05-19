const SUMMARY_PROMPT = `You are a finance-savvy AI spend advisor for Credex. Write ONE paragraph (~100 words) summarizing this team's AI tool audit. Be specific with dollar amounts. Tone: direct, helpful, no hype. Do not invent tools not in the data.

Audit data:
`;

export function buildFallbackSummary(
  monthlySavings: number,
  annualSavings: number,
  tier: string,
  toolCount: number
): string {
  if (tier === "optimal" || monthlySavings < 100) {
    return `Your ${toolCount}-tool stack is already well-aligned with your team size and use case. We found under $100/month in avoidable spend — you're not leaving obvious money on the table. We'll notify you when new pricing or credit programs apply to your vendors.`;
  }
  if (monthlySavings >= 500) {
    return `We identified about $${monthlySavings.toLocaleString()}/month ($${annualSavings.toLocaleString()}/year) in defensible savings across your AI stack — mostly from right-sizing team plans and consolidating overlapping coding assistants. Credex can help capture a large share of this through vendor credits and committed-use programs beyond what self-serve downgrades achieve.`;
  }
  return `Your audit shows roughly $${monthlySavings.toLocaleString()}/month ($${annualSavings.toLocaleString()}/year) in savings from plan right-sizing and removing redundant subscriptions. These are usage-fit changes, not generic vendor swaps. Implementing the per-tool actions below gets most of the value; we'll alert you if credit-market pricing improves further.`;
}

export async function generateAiSummary(context: string): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY not configured");
  }

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 200,
      messages: [
        {
          role: "user",
          content: SUMMARY_PROMPT + context,
        },
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Anthropic API ${res.status}: ${err}`);
  }

  const data = (await res.json()) as {
    content?: { type: string; text?: string }[];
  };
  const text = data.content?.find((c) => c.type === "text")?.text?.trim();
  if (!text) throw new Error("Empty summary from Anthropic");
  return text;
}
