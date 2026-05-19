import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateAiSummary, buildFallbackSummary } from "@/lib/summary";
import { checkRateLimit } from "@/lib/rate-limit";

const schema = z.object({
  context: z.string().min(10),
  monthlySavings: z.number(),
  annualSavings: z.number(),
  tier: z.enum(["high", "moderate", "optimal"]),
  toolCount: z.number(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const limit = checkRateLimit(`summary:${ip}`);
  if (!limit.ok) {
    return NextResponse.json({ error: "Rate limit" }, { status: 429 });
  }

  try {
    const body = schema.parse(await req.json());
    let summary: string;
    let source: "ai" | "fallback" = "ai";

    try {
      summary = await generateAiSummary(body.context);
    } catch {
      summary = buildFallbackSummary(
        body.monthlySavings,
        body.annualSavings,
        body.tier,
        body.toolCount
      );
      source = "fallback";
    }

    return NextResponse.json({ summary, source });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
