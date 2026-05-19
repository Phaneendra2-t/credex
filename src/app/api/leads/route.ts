import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import { persistLead, memoryPersistLead } from "@/lib/supabase";
import { checkRateLimit } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().email(),
  companyName: z.string().optional(),
  role: z.string().optional(),
  teamSize: z.number().optional(),
  auditId: z.string(),
  monthlySavings: z.number(),
  website: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const limit = checkRateLimit(`lead:${ip}`);
  if (!limit.ok) {
    return NextResponse.json({ error: "Rate limit" }, { status: 429 });
  }

  try {
    const body = schema.parse(await req.json());

    if (body.website) {
      return NextResponse.json({ ok: true });
    }

    const saved = await persistLead({
      email: body.email,
      companyName: body.companyName,
      role: body.role,
      teamSize: body.teamSize,
      auditId: body.auditId,
      monthlySavings: body.monthlySavings,
    });
    if (!saved) memoryPersistLead(body);

    const resendKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev";
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    if (resendKey) {
      const resend = new Resend(resendKey);
      const highSavings = body.monthlySavings >= 500;
      await resend.emails.send({
        from,
        to: body.email,
        subject: "Your Credex AI Stack Audit",
        html: `
          <h2>Thanks for completing your AI spend audit</h2>
          <p>Audit ID: <strong>${body.auditId}</strong></p>
          <p>Estimated monthly savings: <strong>$${body.monthlySavings.toLocaleString()}</strong></p>
          <p><a href="${appUrl}/share/${body.auditId}">View your shareable report</a></p>
          ${
            highSavings
              ? "<p>Your savings qualify for a Credex consultation — our team will reach out within 2 business days to discuss vendor credits.</p>"
              : "<p>We'll notify you when new optimizations apply to your stack.</p>"
          }
        `,
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid lead" }, { status: 400 });
  }
}
