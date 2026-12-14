import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";
import { mailOptions, transporter } from "@/lib/server/nodemailer";
import {
  createRateLimiter,
  escapeHtml,
  getClientIp,
} from "@/lib/server/security";
import { GoogleGenAI } from "@google/genai";
import { systemInstruction } from "@/lib/ai/instructions";

const chatSchema = z.object({
  message: z.string().trim().min(1).max(500),
  previousInteractionId: z.string().nullable().optional(),
});

const isAllowed = createRateLimiter({ limit: 10, windowMs: 60 * 60 * 1000 });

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
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

  try {
    const stream = await ai.interactions.create({
      model: "gemini-3.5-flash-lite",
      input: safeMessage,
      stream: true,
      previous_interaction_id: previousInteractionId || undefined,
    });
    res.status(200);
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("X-Accel-Buffering", "no");
    console.log("system prompt", systemInstruction);

    try {
      for await (const event of stream) {
        console.log("Gemini event:", event);
        if (event.event_type === "step.delta" && event.delta.type === "text") {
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
    console.error("Failed to send contact email", err);
    return res.status(500).json({ message: "Failed to send message" });
  }
};

export default handler;
