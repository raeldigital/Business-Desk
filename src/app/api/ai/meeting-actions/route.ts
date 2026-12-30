import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

interface DraftActionOutput {
  title: string;
  suggestedOwnerName: string;
  dueInDays: number;
}

function fallbackExtractActions(
  notes: string,
  teamNames: string[]
): DraftActionOutput[] {
  const lines = notes
    .split(/\r?\n|(?<=[.!?])\s+/)
    .map((l) => l.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter((l) => l.length >= 12);

  const defaultOwner = teamNames[0] || "Manager";
  const picked = lines.slice(0, 5);
  if (picked.length === 0) {
    return [
      {
        title: "Follow up on meeting priorities and assign owners",
        suggestedOwnerName: defaultOwner,
        dueInDays: 2,
      },
    ];
  }

  return picked.map((line, idx) => {
    const matchedOwner =
      teamNames.find((n) =>
        line.toLowerCase().includes(n.split(" ")[0].toLowerCase())
      ) || teamNames[idx % Math.max(1, teamNames.length)] || defaultOwner;

    const dueInDays = /today|urgent|asap/i.test(line)
      ? 1
      : /friday|week/i.test(line)
      ? 4
      : 2;

    return {
      title: line.slice(0, 120),
      suggestedOwnerName: matchedOwner,
      dueInDays,
    };
  });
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

    const body = (await req.json()) as {
      title?: string;
      notes?: string;
      teamNames?: string[];
      industry?: string;
    };

    const notes = (body.notes || "").trim();
    const teamNames = Array.isArray(body.teamNames) ? body.teamNames : [];
    if (!notes) {
      return NextResponse.json(
        { error: "Meeting notes or transcript text is required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GROQ_API_KEY;
    const model = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

    if (!apiKey) {
      return NextResponse.json({
        provider: "local-fallback",
        actions: fallbackExtractActions(notes, teamNames),
      });
    }

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              'You extract concrete business action points from meeting notes. Return strictly JSON: {"actions":[{"title":"short action","suggestedOwnerName":"exact name from team list if mentioned","dueInDays":2}]}. Max 6 actions. Every action must have 1 owner and a realistic dueInDays integer (1-14).',
          },
          {
            role: "user",
            content: `Industry: ${body.industry || "general"}\nMeeting: ${
              body.title || "Team Meeting"
            }\nTeam Members: ${teamNames.join(", ") || "Owner, Manager"}\n\nNotes:\n${notes}`,
          },
        ],
      }),
    });

    if (!res.ok) {
      return NextResponse.json({
        provider: "local-fallback",
        actions: fallbackExtractActions(notes, teamNames),
      });
    }

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    const parsed = JSON.parse(content || "{}");
    const actions: DraftActionOutput[] = Array.isArray(parsed.actions)
      ? parsed.actions
          .filter((a: unknown) => a && typeof a === "object")
          .slice(0, 6)
          .map((a: Record<string, unknown>) => ({
            title: String(a.title || "Follow-up task").slice(0, 140),
            suggestedOwnerName: String(
              a.suggestedOwnerName || teamNames[0] || "Manager"
            ),
            dueInDays: Math.min(30, Math.max(1, Number(a.dueInDays) || 2)),
          }))
      : fallbackExtractActions(notes, teamNames);

    return NextResponse.json({ provider: `groq:${model}`, actions });
  } catch {
    return NextResponse.json(
      { error: "Unable to parse meeting notes." },
      { status: 500 }
    );
  }
}
