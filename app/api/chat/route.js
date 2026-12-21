
// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// import { NextResponse } from "next/server";
// import { searchQdrant } from "@/lib/qdrant";
// import { buildSystemPrompt } from "@/lib/prompt";
// import { sendUnansweredEmail } from "@/lib/sendEmail";

// // ✅ CORS setup
// // Ye origins hamesha allowed rahengi, env set ho ya na ho
// const DEFAULT_ORIGINS = [
//   "https://antheminfotech.com",
//   "https://www.antheminfotech.com",
//   "https://antheminfotech.anthemwork.com",
//   "https://anthem-portfolio.vercel.app",
//   "http://localhost:3000",
//   "http://localhost:3001",
// ];

// // Env ki entries clean karo: spaces, trailing slash hatao, https:// missing ho to add karo
// const envOrigins = (process.env.FRONTEND_URLS || "")
//   .split(",")
//   .map((o) => o.trim().replace(/\/+$/, ""))
//   .filter(Boolean)
//   .map((o) => (/^https?:\/\//i.test(o) ? o : `https://${o}`));

// const allowedOrigins = [...new Set([...DEFAULT_ORIGINS, ...envOrigins])];

// function getCorsHeaders(origin) {
//   const headers = {
//     "Access-Control-Allow-Methods": "POST, OPTIONS",
//     "Access-Control-Allow-Headers": "Content-Type",
//     Vary: "Origin",
//   };

//   // Allowed hai to hi header bhejo, khali value kabhi mat bhejo
//   if (origin && allowedOrigins.includes(origin)) {
//     headers["Access-Control-Allow-Origin"] = origin;
//   }

//   return headers;
// }

// export async function OPTIONS(req) {
//   const origin = req.headers.get("origin") || "";
//   return new Response(null, {
//     status: 204,
//     headers: getCorsHeaders(origin),
//   });
// }

// export async function POST(req) {
//   const origin = req.headers.get("origin") || "";

//   try {
//     const { messages } = await req.json();

//     if (!messages || !Array.isArray(messages)) {
//       return NextResponse.json(
//         { error: "Invalid request body" },
//         { status: 400, headers: getCorsHeaders(origin) }
//       );
//     }

//     const apiKey = process.env.ANTHROPIC_API_KEY;
//     if (!apiKey) {
//       return NextResponse.json(
//         { error: "API key not configured" },
//         { status: 500, headers: getCorsHeaders(origin) }
//       );
//     }

//     // ✅ Last user message
//     const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");

//     // ✅ RAG search
//     const hits = lastUserMsg
//       ? await searchQdrant(lastUserMsg.content, 3)
//       : [];

//     const systemPrompt = buildSystemPrompt(hits);

//     // ✅ Claude API call
//     const response = await fetch("https://api.anthropic.com/v1/messages", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         "x-api-key": apiKey,
//         "anthropic-version": "2023-06-01",
//       },
//       body: JSON.stringify({
//         model: "claude-sonnet-5-5",
//         max_tokens: 600,
//         system: systemPrompt,
//         messages: messages.slice(-4),
//       }),
//     });

//     if (!response.ok) {
//       const error = await response.json();
//       return NextResponse.json(
//         { error: error.error?.message || "API error" },
//         { status: response.status, headers: getCorsHeaders(origin) }
//       );
//     }

//     const data = await response.json();
//     const rawText =
//       data?.content?.find((b) => b.type === "text")?.text || "";

//     // ✅ Parse structured JSON response from Claude
//     let reply = "Sorry, I couldn't generate a response.";
//     let isUnanswered = false;

//     try {
//       // Strip any accidental markdown fences just in case
//       // const clean = rawText.replace(/```json|```/g, "").trim();
//       const clean = rawText.replace(/^```[\w]*\n?/gm, "").replace(/```$/gm, "").trim();
//       const parsed = JSON.parse(clean);
//       reply = parsed.answer || reply;
//       isUnanswered = parsed.unanswered === true;
//     } catch {
//       // Claude didn't return valid JSON — use raw text and don't trigger email
//       console.warn("⚠️ Claude response was not valid JSON, using raw text");
//       reply = rawText || reply;
//       isUnanswered = false;
//     }

//     // ✅ Only send email when Claude explicitly flagged it as unanswered
//     if (isUnanswered && lastUserMsg?.content?.length > 10) {
//       console.log("📧 Sending unanswered email for:", lastUserMsg.content);
//       // ✅ Fire immediately without awaiting
//       await sendUnansweredEmail(lastUserMsg.content).catch((err) =>
//         console.error("Email failed:", err.message)
//       );
//     }

//     return NextResponse.json(
//       { reply },
//       { headers: getCorsHeaders(origin) }
//     );

//   } catch (error) {
//     console.error("Chat API error:", error);
//     return NextResponse.json(
//       { error: "Internal server error" },
//       { status: 500, headers: getCorsHeaders(origin) }
//     );
//   }
// }






export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { searchQdrant } from "@/lib/qdrant";
import { buildSystemPrompt } from "@/lib/prompt";
import { sendUnansweredEmail } from "@/lib/sendEmail";

// ✅ CORS setup
// Ye origins hamesha allowed rahengi, env set ho ya na ho
const DEFAULT_ORIGINS = [
  "https://antheminfotech.com",
  "https://www.antheminfotech.com",
  "https://antheminfotech.anthemwork.com",
  "https://anthem-portfolio.vercel.app",
  "http://localhost:3000",
  "http://localhost:3001",
];

// Env ki entries clean karo: spaces, trailing slash hatao, https:// missing ho to add karo
const envOrigins = (process.env.FRONTEND_URLS || "")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean)
  .map((o) => (/^https?:\/\//i.test(o) ? o : `https://${o}`));

const allowedOrigins = [...new Set([...DEFAULT_ORIGINS, ...envOrigins])];

function getCorsHeaders(origin) {
  const headers = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };

  // Allowed hai to hi header bhejo, khali value kabhi mat bhejo
  if (origin && allowedOrigins.includes(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }

  return headers;
}

export async function OPTIONS(req) {
  const origin = req.headers.get("origin") || "";
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

export async function POST(req) {
  const origin = req.headers.get("origin") || "";

  try {
    const { messages } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400, headers: getCorsHeaders(origin) }
      );
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "API key not configured" },
        { status: 500, headers: getCorsHeaders(origin) }
      );
    }

    // ✅ Last user message
    const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");

    // ✅ RAG search
    const hits = lastUserMsg
      ? await searchQdrant(lastUserMsg.content, 3)
      : [];

    const systemPrompt = `${buildSystemPrompt(hits)}

Respond only with a JSON object: {"answer": "your reply", "unanswered": true or false}`;

    // ✅ Groq API call (OpenAI-compatible)
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
        // Reasoning tokens bhi is limit me count hote hain
        max_completion_tokens: 1500,
        reasoning_effort: "low",
        include_reasoning: false,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.slice(-4).map((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: m.content,
          })),
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      return NextResponse.json(
        { error: error.error?.message || "API error" },
        { status: response.status, headers: getCorsHeaders(origin) }
      );
    }

    const data = await response.json();
    const rawText = data?.choices?.[0]?.message?.content || "";

    // ✅ Parse structured JSON response from the model
    let reply = "Sorry, I couldn't generate a response.";
    let isUnanswered = false;

    try {
      // Strip any accidental markdown fences just in case
      // const clean = rawText.replace(/```json|```/g, "").trim();
      const clean = rawText.replace(/^```[\w]*\n?/gm, "").replace(/```$/gm, "").trim();
      const parsed = JSON.parse(clean);
      reply = parsed.answer || reply;
      isUnanswered = parsed.unanswered === true;
    } catch {
      // Model didn't return valid JSON — use raw text and don't trigger email
      console.warn("⚠️ Model response was not valid JSON, using raw text");
      reply = rawText || reply;
      isUnanswered = false;
    }

    // ✅ Only send email when the model explicitly flagged it as unanswered
    if (isUnanswered && lastUserMsg?.content?.length > 10) {
      console.log("📧 Sending unanswered email for:", lastUserMsg.content);
      // ✅ Fire immediately without awaiting
      await sendUnansweredEmail(lastUserMsg.content).catch((err) =>
        console.error("Email failed:", err.message)
      );
    }

    return NextResponse.json(
      { reply },
      { headers: getCorsHeaders(origin) }
    );

  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500, headers: getCorsHeaders(origin) }
    );
  }
}