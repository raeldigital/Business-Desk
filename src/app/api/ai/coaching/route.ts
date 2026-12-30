import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface CoachingPayload {
  businessName: string;
  industry: string;
  salesHealthPct: number;
  outstandingBalances: number;
  currency: string;
  openRedFlags: number;
  lowStockItems: string[];
  recentBlockers: string[];
}

function fallbackSuggestions(p: CoachingPayload) {
  const fixes: string[] = [];
  if (p.openRedFlags > 0) {
    fixes.push(
      `Clear ${p.openRedFlags} open red flag(s) immediately — reschedule only with a logged reason or reassign stalled work.`
    );
  }
  if (p.salesHealthPct < 90) {
    fixes.push(
      `Sales Health is ${p.salesHealthPct}%. Run a 48-hour follow-up sprint on unpaid customer balances (${p.currency} ${Math.round(
        p.outstandingBalances
      ).toLocaleString()}).`
    );
  }
  if (p.lowStockItems.length > 0) {
    fixes.push(
      `Reorder low-stock items before production stalls: ${p.lowStockItems.slice(0, 3).join(", ")}.`
    );
  }
  if (p.recentBlockers.length > 0 && fixes.length < 3) {
    fixes.push(`Remove recurring team blocker: "${p.recentBlockers[0]}".`);
  }
  while (fixes.length < 3) {
    fixes.push(
      "Enforce 100% daily closing check-in completion across all active staff before closing time."
    );
  }

  return {
    provider: "local-fallback",
    topThreeFixes: fixes.slice(0, 3),
    skillFocus:
      p.salesHealthPct < 90
        ? "Sales Follow-Up & Deposit Collection"
        : p.openRedFlags > 0
        ? "Delegation & Deadline Discipline"
        : "Operational Scaling & Repeat Customer Systems",
  };
}

export async function POST(req: Request) {
  try {
    // Require authenticated Supabase session when backend is configured
    const sb = await createSupabaseServerClient();
    if (sb) {
      const {
        data: { user },
      } = await sb.auth.getUser();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }

    const payload = (await req.json()) as CoachingPayload;
    const apiKey = process.env.GROQ_API_KEY;
    const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

    if (!apiKey) {
      return NextResponse.json(fallbackSuggestions(payload));
    }

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'You are a pragmatic SME business advisor for Business Desk. Return strictly JSON: {"topThreeFixes":["fix 1","fix 2","fix 3"],"skillFocus":"short recommended learning topic"}. Keep each fix crisp (max 22 words), specific to the metrics provided.',
          },
          {
            role: "user",
            content: JSON.stringify(payload),
          },
        ],
      }),
    });

    if (!res.ok) {
      return NextResponse.json(fallbackSuggestions(payload));
    }

    const data = await res.json();
    const parsed = JSON.parse(data?.choices?.[0]?.message?.content || "{}");
    if (!Array.isArray(parsed.topThreeFixes) || parsed.topThreeFixes.length === 0) {
      return NextResponse.json(fallbackSuggestions(payload));
    }

    return NextResponse.json({
      provider: `groq:${model}`,
      topThreeFixes: parsed.topThreeFixes.slice(0, 3).map(String),
      skillFocus: String(parsed.skillFocus || "Execution & Cash Flow"),
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to generate coaching suggestions." },
      { status: 500 }
    );
  }
}
