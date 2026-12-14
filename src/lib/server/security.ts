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
 * Fixed-window, in-memory rate limiter supporting minute, hour and day limits.
 * State lives per server instance, so on serverless hosts it is best-effort;
 * swap for a shared store (e.g. Upstash) if stricter limits are needed.
 *
 * A request is allowed only if it fits within every configured window.
 * Rejected requests do not count toward any window.
 */
type RateLimits = {
  perMinute?: number;
  perHour?: number;
  perDay?: number;
};

type Entry = { count: number; resetAt: number };

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

export const createRateLimiter = ({
  perMinute,
  perHour,
  perDay,
}: RateLimits) => {
  const windows = [
    { limit: perMinute, ms: MINUTE_MS },
    { limit: perHour, ms: HOUR_MS },
    { limit: perDay, ms: DAY_MS },
  ].filter(
    (w): w is { limit: number; ms: number } => typeof w.limit === "number",
  );

  // One entry per configured window, in the same order as `windows`.
  const hits = new Map<string, Entry[]>();

  return (key: string): boolean => {
    const now = Date.now();
    const entries = hits.get(key) ?? [];

    // Pass 1: reject without consuming quota if any window is exhausted.
    const isExhausted = windows.some((w, i) => {
      const entry = entries[i];
      return !!entry && entry.resetAt > now && entry.count >= w.limit;
    });

    if (isExhausted) return false;

    // Pass 2: all windows have room, so record the hit in each.
    windows.forEach((w, i) => {
      const entry = entries[i];
      if (!entry || entry.resetAt <= now) {
        entries[i] = { count: 1, resetAt: now + w.ms };
      } else {
        entry.count += 1;
      }
    });
    hits.set(key, entries);

    // Best-effort cleanup: drop keys whose windows have all expired.
    if (hits.size > 10_000) {
      hits.forEach((es, k) => {
        if (es.every((e) => e.resetAt <= now)) hits.delete(k);
      });
    }

    return true;
  };
};
