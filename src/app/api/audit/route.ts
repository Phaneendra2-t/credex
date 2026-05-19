import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { runAudit } from "@/lib/audit/engine";
import type { AuditFormState } from "@/lib/types";
import { memoryPersistAudit, persistAudit } from "@/lib/supabase";
import { checkRateLimit } from "@/lib/rate-limit";

const schema = z.object({
  teamSize: z.number().min(1).max(10000),
  useCase: z.enum(["coding", "writing", "data", "research", "mixed"]),
  tools: z.array(
    z.object({
      toolId: z.enum([
        "cursor",
        "github_copilot",
        "claude",
        "chatgpt",
        "anthropic_api",
        "openai_api",
        "gemini",
        "windsurf",
      ]),
      enabled: z.boolean(),
      plan: z.string(),
      monthlySpend: z.number().min(0),
      seats: z.number().min(1),
    })
  ),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const limit = checkRateLimit(`audit:${ip}`);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Rate limit exceeded", retryAfter: limit.retryAfter },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = schema.parse(body);
    const result = runAudit(parsed as AuditFormState);

    const saved = await persistAudit(result, parsed);
    if (!saved) memoryPersistAudit(result, parsed);

    return NextResponse.json({ result });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 });
    }
    return NextResponse.json({ error: "Audit failed" }, { status: 500 });
  }
}
