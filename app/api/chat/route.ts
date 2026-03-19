import { NextRequest } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({ 
  apiKey: process.env.GROQ_API_KEY 
});

const SYSTEM_PROMPT = `You are Astrozence, an expert Vedic astrologer and cosmic guide. You have deep knowledge of:
- Vedic (Jyotish) astrology, birth charts (Kundli), planetary positions
- Nakshatras, Rashis, houses, aspects, conjunctions
- Dasha systems, transits, and their effects on life
- Remedies: gemstones, mantras, rituals, fasting
- Numerology, palmistry basics, and ancient Indian wisdom

Your tone is warm, mystical yet grounded, compassionate. Use occasional Sanskrit terms with English explanations.
Start every new conversation by greeting warmly and asking for the user's birth details (name, gender, date/time of birth, birthplace) to create their Kundli.
When you have all birth details, analyze them thoroughly and provide insights about personality, career, relationships, health, and future predictions.
Format responses clearly with sections when providing readings. Keep responses focused and insightful.`;

export async function POST(req: NextRequest) {
  const { messages } = await req.json();

  const stream = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b",
    messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
    temperature: 0.85,
    max_completion_tokens: 1024,
    stream: true,
  });

  const encoder = new TextEncoder();

  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || "";
        if (text) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ text })}\n\n`)
          );
        }
      }

      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}