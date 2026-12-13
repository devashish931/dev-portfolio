import type { NextApiRequest } from "next";

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);

export const getClientIp = (req: NextApiRequest): string => {
  const forwarded = req.headers["x-forwarded-for"];
  const ip = Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(",")[0];
  return ip?.trim() || req.socket.remoteAddress || "unknown";
};

/**
 * Fixed-window, in-memory rate limiter. State lives per server instance, so on
 * serverless hosts it is best-effort; swap for a shared store (e.g. Upstash)
 * if stricter limits are needed.
 */
export const createRateLimiter = ({
  limit,
  windowMs,
}: {
  limit: number;
  windowMs: number;
}) => {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return (key: string): boolean => {
    const now = Date.now();
    const entry = hits.get(key);

    if (!entry || entry.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      if (hits.size > 10_000) {
        hits.forEach((value, k) => value.resetAt <= now && hits.delete(k));
      }
      return true;
    }

    entry.count += 1;
    return entry.count <= limit;
  };
};
