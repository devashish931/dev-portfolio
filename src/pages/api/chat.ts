import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";
import { createRateLimiter, getClientIp } from "@/lib/server/security";
import { GoogleGenAI } from "@google/genai";
import { systemInstruction } from "@/lib/ai/instructions";

const chatSchema = z.object({
  message: z.string().trim().min(1).max(300),
  previousInteractionId: z.string().nullable().optional(),
});

const isAllowed = createRateLimiter({
  perMinute: 5,
  perHour: 10,
  perDay: 20,
});

type ResponseData = { data: string; success: true } | { message: string };

const ai = new GoogleGenAI({});

const handler = async (
  req: NextApiRequest,
  res: NextApiResponse<ResponseData>,
) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ message: "Method Not Allowed" });
  }

  if (!isAllowed(getClientIp(req))) {
    return res
      .status(429)
      .json({ message: "Too many messages. Please try again later." });
  }

  const parsed = chatSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Bad Request" });
  }

  const { message, previousInteractionId } = parsed.data;
  try {
    const stream = await ai.interactions.create({
      model: "gemini-3.5-flash-lite",
      input: message,
      stream: true,
      previous_interaction_id: previousInteractionId || undefined,
      system_instruction: systemInstruction,
      generation_config: {
        max_output_tokens: 500,
        thinking_level: "minimal",
      },
    });
    res.status(200);
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("X-Accel-Buffering", "no");

    try {
      for await (const event of stream) {
        if (
          event.event_type === "step.delta" &&
          event.delta.type === "text" &&
          event.delta.text
        ) {
          res.write(event.delta.text);
        }

        if (event.event_type === "interaction.created") {
          res.setHeader("X-Interaction-ID", event.interaction.id);
        }
      }

      res.end();
    } catch (err) {
      console.error("Gemini streaming failed", err);
      res.destroy(err as Error);
    }
  } catch (err) {
    return res.status(500).json({ message: "Assisstant request failed" });
  }
};

export default handler;
