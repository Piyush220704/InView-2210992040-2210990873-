import { NextResponse } from "next/server";

export const runtime = "nodejs";

const POLL_MS = 350;
const MAX_WAIT_MS = 120_000;

type Judge0Submission = {
  token?: string;
  status?: { id?: number; description?: string };
  stdout?: string | null;
  stderr?: string | null;
  compile_output?: string | null;
  message?: string | null;
  time?: string | null;
  memory?: number | null;
};

function judge0Headers(): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const rapidKey = process.env.JUDGE0_RAPIDAPI_KEY;
  if (rapidKey) {
    headers["X-RapidAPI-Key"] = rapidKey;
    headers["X-RapidAPI-Host"] =
      process.env.JUDGE0_RAPIDAPI_HOST || "judge0-ce.p.rapidapi.com";
  } else {
    const token = process.env.JUDGE0_AUTH_TOKEN;
    const headerName = process.env.JUDGE0_AUTH_HEADER || "X-Auth-Token";
    if (token) {
      headers[headerName] = token;
    }
  }
  return headers;
}

async function submitAndPoll(
  judge0Url: string,
  payload: { source_code: string; language_id: number; stdin: string }
): Promise<Judge0Submission> {
  const headers = judge0Headers();
  const create = await fetch(
    `${judge0Url}/submissions?base64_encoded=false&wait=false`,
    {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    }
  );

  if (!create.ok) {
    const errorText = await create.text();
    throw new Error(`Judge0 error: ${errorText}`);
  }

  const { token } = (await create.json()) as { token?: string };
  if (!token) {
    throw new Error("Judge0 did not return a submission token.");
  }

  const deadline = Date.now() + MAX_WAIT_MS;
  while (Date.now() < deadline) {
    const poll = await fetch(
      `${judge0Url}/submissions/${token}?base64_encoded=false`,
      { headers }
    );
    if (!poll.ok) {
      const errorText = await poll.text();
      throw new Error(`Judge0 poll error: ${errorText}`);
    }
    const result = (await poll.json()) as Judge0Submission;
    const statusId = result.status?.id;
    if (statusId !== 1 && statusId !== 2) {
      return result;
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }

  throw new Error(
    `Judge0 execution timed out after ${MAX_WAIT_MS / 1000} seconds.`
  );
}

export async function POST(request: Request) {
  try {
    const { code, languageId, stdin } = await request.json();

    if (!code || !languageId) {
      return NextResponse.json(
        { error: "Missing required fields: code and languageId" },
        { status: 400 }
      );
    }

    const judge0Url = process.env.JUDGE0_API_URL || "http://localhost:2358";

    const result = await submitAndPoll(judge0Url, {
      source_code: code,
      language_id: languageId,
      stdin: stdin || "",
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Code execution error:", error);
    const judge0Url = process.env.JUDGE0_API_URL || "http://localhost:2358";

    if (error instanceof Error) {
      const nested =
        "cause" in error ? (error as Error & { cause?: unknown }).cause : undefined;
      const conn =
        nested && typeof nested === "object" && "code" in nested
          ? String((nested as { code?: string }).code)
          : undefined;
      if (conn === "ECONNREFUSED") {
        return NextResponse.json(
          { error: `Cannot reach Judge0 at ${judge0Url}` },
          { status: 502 }
        );
      }
      if (
        error.message.startsWith("Judge0") ||
        error.message.includes("timed out")
      ) {
        return NextResponse.json({ error: error.message }, { status: 502 });
      }
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Execution failed" },
      { status: 500 }
    );
  }
}
