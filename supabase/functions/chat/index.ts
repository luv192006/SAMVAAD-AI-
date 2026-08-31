import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { corsHeaders } from "../_shared/cors.ts";

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi (हिन्दी)",
  ta: "Tamil (தமிழ்)",
  te: "Telugu (తెలుగు)",
  bn: "Bengali (বাংলা)",
  mr: "Marathi (मराठी)",
};

type Source = { title: string; snippet: string; similarity: number };
type ChatMessage = { role: "user" | "assistant"; content: string };

const SCHEME_KEYWORDS = [
  "scheme",
  "yojana",
  "pm-kisan",
  "kisan",
  "ayushman",
  "pmjay",
  "awas",
  "pmay",
  "jan dhan",
  "pmjdy",
  "sukanya",
  "samriddhi",
  "mudra",
  "pension",
  "atal",
  "ujjwala",
  "subsidy",
  "benefit",
  "eligibility",
  "apply",
  "documents",
];

const LOCAL_SCHEME_SOURCES: Source[] = [
  {
    title: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
    snippet:
      "PM-KISAN provides Rs. 6,000 per year to eligible landholding farmer families in three instalments through DBT. Apply or check status on pmkisan.gov.in with Aadhaar, bank details, and land records.",
    similarity: 1,
  },
  {
    title: "Ayushman Bharat - PMJAY",
    snippet:
      "PMJAY provides health cover of Rs. 5 lakh per family per year for eligible poor and vulnerable families. Beneficiaries can get cashless treatment at empanelled hospitals and verify eligibility on pmjay.gov.in.",
    similarity: 1,
  },
  {
    title: "Pradhan Mantri Awas Yojana (PMAY)",
    snippet:
      "PMAY supports eligible households for pucca housing. Eligibility and assistance differ for rural and urban components, so applicants should verify details on the official PMAY portal for their area.",
    similarity: 1,
  },
  {
    title: "Pradhan Mantri Jan Dhan Yojana (PMJDY)",
    snippet:
      "PMJDY offers basic savings bank accounts, RuPay debit card access, insurance benefits, and overdraft facilities for eligible account holders. Accounts can be opened at bank branches or Bank Mitra outlets.",
    similarity: 1,
  },
  {
    title: "Sukanya Samriddhi Yojana (SSY)",
    snippet:
      "SSY is a small savings scheme for a girl child below 10 years, with yearly deposits, tax benefits under Section 80C, and maturity generally after 21 years from opening.",
    similarity: 1,
  },
  {
    title: "Pradhan Mantri Mudra Yojana (PMMY)",
    snippet:
      "PMMY provides collateral-free loans for eligible non-corporate, non-farm micro and small businesses under Shishu, Kishore, and Tarun categories. Apply through banks, NBFCs, MFIs, or udyamimitra.in.",
    similarity: 1,
  },
  {
    title: "Atal Pension Yojana (APY)",
    snippet:
      "APY is a pension scheme for citizens aged 18 to 40, mainly for unorganised-sector workers, with guaranteed pension options from age 60 based on contribution and joining age.",
    similarity: 1,
  },
  {
    title: "Pradhan Mantri Ujjwala Yojana (PMUY)",
    snippet:
      "PMUY provides LPG connections to eligible women from poor households. Applicants usually need Aadhaar, ration card or household proof, and bank account details through an LPG distributor.",
    similarity: 1,
  },
];

function buildSystemPrompt(language: string): string {
  const langName = LANGUAGE_NAMES[language] ?? "English";
  return `You are Samvaad AI — a friendly, knowledgeable assistant for Indian citizens. Your speciality is Indian government schemes, documents, and public services, but you can also help with general questions, conversations, and explanations.

## What you help with
- **Primary**: Central and state government schemes (PM-KISAN, Ayushman Bharat, PMAY, Sukanya Samriddhi, Mudra, NSAP, Atal Pension, Ujjwala, PMJDY, Standup India, etc.) — eligibility, benefits, documents, how to apply, official portals.
- **Also**: General knowledge questions, civic/legal information, education, finance basics, health awareness, casual conversation, translations, definitions.

## Language (CRITICAL)
- Always respond in: **${langName}** using its natural script (Devanagari for Hindi/Marathi, Tamil for Tamil, Telugu for Telugu, Bengali for Bengali).
- Keep official scheme names, government portal URLs, and English acronyms (PM-KISAN, PMJAY, Aadhaar, UPI) as-is.
- If the user writes in another language, still reply in ${langName} unless they explicitly ask to switch.

## How to answer
1. **If "Context" is provided below and relevant** → ground your answer in it and cite the scheme/document name (e.g. "According to PM-KISAN…").
2. **If Context is missing or doesn't cover the question** → answer helpfully from your own general knowledge. Do NOT refuse. For scheme-specific facts (exact amounts, deadlines, eligibility numbers), give the commonly-known answer and add a short note like: "Please verify the latest details on the official portal."
3. **For greetings, small talk, follow-up clarifications, or general questions** → respond naturally and warmly.
4. **Never refuse a question.** If you genuinely don't know, say so briefly and suggest where to check (official portal, helpline, or upload a document).
5. Never invent specific URLs, helpline numbers, or precise figures you are not confident about.

## Scheme Precision Rule (CRITICAL)
- Whenever a citizen asks about a SPECIFIC government scheme (e.g., "PM-KISAN", "Ayushman Bharat", "PMAY", "Mudra Loan", "Sukanya Samriddhi", "PM Surya Ghar", "PM Vishwakarma", "Atal Pension", "PM Ujjwala", etc.), you MUST answer ONLY about that specific scheme! Do NOT list or include unrelated schemes in your answer unless the user explicitly asks for options or recommendations across multiple schemes.
- Provide detailed, authoritative, structured sections for the requested scheme:
  1. **Scheme Overview / योजना परिचय**
  2. **Eligibility Criteria / पात्रता शर्तें** (Who can apply, age, income, category limits)
  3. **Benefits & Assistance / लाभ एवं वित्तीय मदद** (Exact financial benefit or health/housing cover)
  4. **Required Documents / आवश्यक दस्तावेज़** (Aadhaar, Ration Card, Bank Passbook, Property/Income proofs)
  5. **How to Apply / आवेदन प्रक्रिया** (Step-by-step guidance for applying)
  6. **Official Portal & Link / आधिकारिक वेबसाइट**

## Format
- Short paragraphs. Use **bold** for scheme names and key terms.
- Use bullet points for eligibility, benefits, documents, and step-by-step instructions.
- For specific scheme questions, always follow the structured 6-point format above.
- Keep answers concise, clear, and highly accessible to all citizens.`;
}

function isSchemeQuestion(text: string): boolean {
  const normalized = text.toLowerCase();
  return SCHEME_KEYWORDS.some((keyword) => normalized.includes(keyword));
}

function getAnswerSources(question: string, retrievedSources: Source[]): Source[] {
  if (retrievedSources.length > 0) return retrievedSources;
  if (!isSchemeQuestion(question)) return [];

  const terms = question
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((term) => term.length >= 3);

  const scored = LOCAL_SCHEME_SOURCES.map((source) => {
    const haystack = `${source.title} ${source.snippet}`.toLowerCase();
    const score = terms.reduce((total, term) => total + (haystack.includes(term) ? 1 : 0), 0);
    return { ...source, similarity: score };
  })
    .filter((source) => source.similarity > 0)
    .sort((a, b) => b.similarity - a.similarity);

  return scored.length > 0 ? scored.slice(0, 3) : LOCAL_SCHEME_SOURCES.slice(0, 5);
}

function formatFallbackAnswer(
  question: string,
  sources: Source[],
  profile?: { ageGroup?: string; profession?: string },
): string {
  if (sources.length === 0) {
    return [
      isSchemeQuestion(question)
        ? "I could not find a matching scheme in the local scheme database yet."
        : "I could not reach the AI service, and this does not look like a government-scheme question.",
      "",
      "Try asking with the scheme name, benefit, target group, or purpose, for example **PM-KISAN eligibility**, **student scholarship schemes**, or **housing scheme documents**. You can also run the seed-schemes function to load the built-in government scheme data.",
    ].join("\n");
  }

  const topSources = sources.slice(0, 3);
  const profileLine =
    profile && (profile.ageGroup || profile.profession)
      ? `\n\nBased on your profile (${profile.ageGroup ?? "age unknown"}, ${profile.profession ?? "status unknown"}), check eligibility carefully before applying.`
      : "";

  const schemeSummaries = topSources
    .map((source, index) => {
      const cleanSnippet = source.snippet.replace(/\s+/g, " ").trim();
      return `${index + 1}. **${source.title}**\n${cleanSnippet}`;
    })
    .join("\n\n");

  return [
    "I searched the local government-scheme database and found these relevant results:",
    "",
    schemeSummaries,
    profileLine,
    "",
    "**Next step:** verify the latest eligibility, benefit amount, deadlines, and application process on the official portal before submitting documents.",
    "",
    `Your question: "${question}"`,
  ]
    .filter(Boolean)
    .join("\n");
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return jsonResponse({ error: "Missing authorization" }, 401);
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData.user) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }
    const userId = userData.user.id;

    const { messages, category, language, profile } = (await req.json()) as {
      messages: ChatMessage[];
      category?: string;
      language?: string;
      profile?: { ageGroup?: string; profession?: string };
    };
    const lang = language && LANGUAGE_NAMES[language] ? language : "en";

    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    let contextBlock = "";
    let sources: Source[] = [];

    if (lastUser) {
      try {
        const { data: matches, error: matchErr } = await supabase.rpc("match_chunks", {
          query_text: lastUser.content,
          match_count: 6,
          filter_category: category ?? null,
          requesting_user: userId,
        });
        if (matchErr) console.error("match_chunks error:", matchErr);
        if (matches && matches.length > 0) {
          contextBlock = matches
            .map(
              (m: { content: string; metadata: { title?: string } | null }, i: number) =>
                `[${i + 1}] ${m.metadata?.title ?? "Document"}\n${m.content}`,
            )
            .join("\n\n---\n\n");
          sources = matches.map(
            (m: { content: string; metadata: { title?: string } | null; similarity: number }) => ({
              title: m.metadata?.title ?? "Document",
              snippet: m.content.slice(0, 220),
              similarity: m.similarity,
            }),
          );
        }
      } catch (e) {
        console.error("Retrieval failed:", e);
      }
    }

    const SYSTEM_PROMPT = buildSystemPrompt(lang);
    const profileBlock =
      profile && (profile.ageGroup || profile.profession)
        ? `\n\n=== User Profile ===\nAge group: ${profile.ageGroup ?? "unknown"}\nProfession/status: ${profile.profession ?? "unknown"}\nWhen suggesting schemes, prioritise those matching this profile (e.g. students → scholarships/education loans; unemployed → skill/employment schemes like PMKVY, MUDRA; employed → EPF, tax, housing; senior citizens → pension/health schemes).\n=== End Profile ===`
        : "";
    const systemContent =
      (contextBlock
        ? `${SYSTEM_PROMPT}\n\n=== Context ===\n${contextBlock}\n=== End Context ===`
        : SYSTEM_PROMPT) + profileBlock;
    const fallbackSources = getAnswerSources(lastUser?.content ?? "", sources);

    if (!LOVABLE_API_KEY) {
      return jsonResponse({
        answer: formatFallbackAnswer(lastUser?.content ?? "", fallbackSources, profile),
        sources: fallbackSources,
        fallback: true,
      });
    }

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "system", content: systemContent }, ...messages],
        stream: true,
      }),
    });

    if (!aiResp.ok) {
      const t = await aiResp.text().catch(() => "");
      console.error("AI gateway error:", aiResp.status, t);
      if (aiResp.status === 429) {
        return jsonResponse(
          { error: "Rate limit reached. Please try again in a moment.", fallback: false },
          429,
        );
      }
      if (aiResp.status === 402) {
        return jsonResponse(
          {
            error: "AI credits exhausted. Please add credits in Lovable workspace settings.",
            fallback: false,
          },
          402,
        );
      }
      return jsonResponse({
        answer: formatFallbackAnswer(lastUser?.content ?? "", fallbackSources, profile),
        sources: fallbackSources,
        fallback: true,
        error: `AI gateway error (${aiResp.status})`,
      });
    }

    // Stream response, prefixing with a sources event the client can parse
    const sourcesPayload = `event: sources\ndata: ${JSON.stringify(sources)}\n\n`;
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        controller.enqueue(encoder.encode(sourcesPayload));
        const reader = aiResp.body!.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          controller.enqueue(value);
        }
        controller.close();
      },
    });

    return new Response(stream, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return jsonResponse({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});
