import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";
import { mailOptions, transporter } from "@/lib/server/nodemailer";
import {
  createRateLimiter,
  escapeHtml,
  getClientIp,
} from "@/lib/server/security";

const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(1).max(1000),
  // Honeypot: hidden from real users, bots tend to fill it in.
  company: z.string().max(0).optional(),
});

const isAllowed = createRateLimiter({ limit: 5, windowMs: 60 * 60 * 1000 });

type ResponseData = { success: true } | { message: string };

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

  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Bad Request" });
  }

  const { name, email, message } = parsed.data;
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");

  try {
    await transporter.sendMail({
      ...mailOptions,
      replyTo: email,
      subject: `Portfolio message from ${name.replace(/[\r\n]+/g, " ")}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      html: `<h1>Name: ${safeName}</h1>
        <h2>Email: ${safeEmail}</h2>
        <p>${safeMessage}</p>`,
    });
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("Failed to send contact email", err);
    return res.status(500).json({ message: "Failed to send message" });
  }
};

export default handler;
