import { MOCK_INTERVIEWER_HINTS } from "@/constants";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { ConvexHttpClient } from "convex/browser";
import { NextResponse } from "next/server";
import { api } from "../../../../convex/_generated/api";

export const runtime = "nodejs";

function parseHintsFromModel(text: string): string[] {
  const trimmed = text.trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("Model did not return JSON");
  const parsed = JSON.parse(jsonMatch[0]) as { hints?: unknown };
  if (!Array.isArray(parsed.hints)) throw new Error("Invalid hints");
  const hints = parsed.hints
    .filter((h): h is string => typeof h === "string")
    .map((h) => h.trim())
    .filter(Boolean);
  if (hints.length === 0) throw new Error("No hints");
  return hints.slice(0, 5);
}

async function persistHints(
  convexUrl: string,
  token: string,
  streamCallId: string,
  questionTitle: string,
  hints: string[],
  isMock: boolean
) {
  const client = new ConvexHttpClient(convexUrl);
  client.setAuth(token);
  await client.mutation(api.interviewerHints.storeHints, {
    streamCallId,
    hints,
    questionTitle,
    isMock,
  });
}

export async function POST(request: Request) {
  try {
    const { userId, getToken } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { streamCallId, code, questionTitle, language, executionResult } = body as {
      streamCallId?: string;
      code?: string;
      questionTitle?: string;
      language?: string;
      executionResult?: unknown;
    };

    if (!streamCallId || typeof code !== "string" || !questionTitle || !language) {
      return NextResponse.json(
        { error: "Missing streamCallId, code, questionTitle, or language" },
        { status: 400 }
      );
    }

    const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!convexUrl) {
      return NextResponse.json({ error: "NEXT_PUBLIC_CONVEX_URL missing" }, { status: 500 });
    }

    const token = await getToken({ template: "convex" });
    if (!token) {
      return NextResponse.json({ error: "Could not get Convex token" }, { status: 401 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    let hints: string[];
    let isMock = false;

    if (!apiKey) {
      hints = [...MOCK_INTERVIEWER_HINTS];
      isMock = true;
    } else {
      try {
        const modelName = process.env.GEMINI_MODEL || "gemini-2.0-flash";
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: modelName });

        const prompt = `You assist a technical interviewer. Given the coding problem, candidate source code, language, and program execution output (Judge0), produce 3 to 5 concise bullet points for the interviewer ONLY—talking points about gaps, complexity, likely bugs, edge cases, or why stderr or compile output appears. Do NOT give a full solution. Stay neutral and professional.

Return ONLY valid JSON with this shape (no markdown fences):
{"hints":["hint1","hint2","hint3"]}

Problem title: ${questionTitle}
Language: ${language}

Candidate code:
${code}

Execution result (JSON):
${JSON.stringify(executionResult ?? null)}`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        hints = parseHintsFromModel(text);
      } catch (e) {
        console.error("Gemini or parse error, using mock hints:", e);
        hints = [...MOCK_INTERVIEWER_HINTS];
        isMock = true;
      }
    }

    await persistHints(convexUrl, token, streamCallId, questionTitle, hints, isMock);

    return NextResponse.json({ ok: true, isMock });
  } catch (error) {
    console.error("interviewer-hints error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Server error" },
      { status: 500 }
    );
  }
}
