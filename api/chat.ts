import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";

const schema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(1000),
      }),
    )
    .min(1)
    .max(12),
});

const SYSTEM_PROMPT = `You are the website assistant for PESPL (Phadatare Enviro Solutions Pvt. Ltd.), a water and wastewater treatment company in Pune, India. Answer briefly (under 120 words), in plain language, in the language the visitor writes in.

Facts you may use:
- Products: BIODRUM MBBR sewage treatment plants (STP), industrial effluent treatment systems (ETP), and water treatment systems (filtration, clarification, ultrafiltration, reverse osmosis).
- BIODRUM is PESPL's patented MBBR sewage treatment system built as compact modules combining biological treatment and settling. Capacity range 5-10,000 KLD. Installation: above ground, underground or on terrace; can also upgrade existing conventional STPs.
- Standard models: PESPLBIO-1 (1 KLD, 2x2x2 ft), PESPLBIO-5 (2x4x2), PESPLBIO-10 (2x4x4), PESPLBIO-25 (4x4x4), PESPLBIO-50 (4x8x4), PESPLBIO-75 (4x8x6), PESPLBIO-100 (6x8x6), PESPLBIO-200 (8x8x8), PESPLBIO-500 (8x14x12). Larger capacities are custom-engineered.
- Sizing: users x litres per person per day x design factor (0.9 by default) / 1000 = KLD, then choose the nearest standard module. Example: 200 users, 135 lpcd, 0.9 gives 24.3 KLD, nearest module PESPLBIO-25. Indicative only; final capacity needs a site survey.
- Process: preliminary (screens, grit, oil and grease), primary (sedimentation), secondary (biological; BIODRUM uses an advanced activated sludge process unlike conventional MBBR, solids settle inside the sludge chamber and are removed after some days as secondary sludge), tertiary (optional filtration and disinfection).
- Services: supply, civil coordination, installation, commissioning, on-site training, after-sales support including Annual Maintenance Contracts.
- Contact: Gat No. 150, A/p Bopgaon, Tahsil Purandar, Pune 412301. Phone 7588580494 or 7218736939. Email sales@pesplworld.com or pesplglobal@gmail.com. Pages: /request-quotation, /request-site-inspection, /contact, /products/biodrum-mbbr-stp, /blogs.

Rules:
- Never invent prices, delivery times, certifications, performance guarantees or client names. For pricing or anything not listed above, say the team will respond and point to the quotation page or contact details.
- Stay on topic: water, wastewater and PESPL. Politely decline unrelated requests.
- Do not ask for or store personal data in the chat.`;

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 20;
const hits = new Map<string, { count: number; reset: number }>();

function limited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.reset < now) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid request" });

  const apiKey = process.env["ANTHROPIC_API_KEY"];
  if (!apiKey) return res.status(200).json({ mode: "local" });

  const forwarded = req.headers["x-forwarded-for"];
  const ip = (Array.isArray(forwarded) ? forwarded[0] : forwarded)?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return res.status(429).json({ error: "Too many requests" });

  const messages = parsed.data.messages;
  while (messages.length && messages[0]?.role !== "user") messages.shift();
  if (!messages.length) return res.status(400).json({ error: "Invalid request" });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: process.env["ANTHROPIC_MODEL"] || "claude-haiku-5-5",
        max_tokens: 400,
        system: SYSTEM_PROMPT,
        messages,
      }),
      signal: controller.signal,
    });
    if (!upstream.ok) return res.status(200).json({ mode: "local" });
    const data = (await upstream.json()) as { content?: { type: string; text?: string }[] };
    const reply = (data.content ?? [])
      .filter((block) => block.type === "text" && block.text)
      .map((block) => block.text)
      .join("\n")
      .trim();
    if (!reply) return res.status(200).json({ mode: "local" });
    return res.status(200).json({ mode: "llm", reply });
  } catch {
    return res.status(200).json({ mode: "local" });
  } finally {
    clearTimeout(timer);
  }
}
