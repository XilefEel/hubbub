import type { DateTime, Message, Reaction, User } from "./types";
import { ClientResponseError } from "pocketbase";
import { isToday, isYesterday } from "date-fns";
import { ConnectionError, ConnectionErrorReason } from "livekit-client";

export function isUniqueConstraintError(err: unknown): boolean {
  if (!(err instanceof ClientResponseError)) return false;
  return err.status === 400 && JSON.stringify(err.data).includes("unique");
}

export function isNotFoundError(err: unknown) {
  return (
    err instanceof ClientResponseError &&
    (err.status === 404 || err.status === 400)
  );
}

export function getErrorMessage(error: unknown): string {
  console.error(error);

  if (error instanceof ClientResponseError) {
    if (error.isAbort) return "";

    switch (error.status) {
      case 0:
      case 502:
      case 503:
      case 504:
        return "Can't reach the server";
      case 400:
        return error.response?.message || "Invalid request";
      case 401:
        return "You need to log in again";
      case 403:
        return "You don't have permission to do that";
      case 404:
        return "Not found";
      case 429:
        return "Slow down a bit";
      default:
        return "Something went wrong";
    }
  }

  if (error instanceof ConnectionError) {
    switch (error.reason) {
      case ConnectionErrorReason.ServerUnreachable:
        return "Can't connect to voice. Server unreachable";
      case ConnectionErrorReason.NotAllowed:
        return "You don't have permission to join this voice channel";
      case ConnectionErrorReason.Timeout:
        return "Voice connection timed out";
      case ConnectionErrorReason.Cancelled:
        return "";
      default:
        return "Couldn't join voice channel";
    }
  }

  if (typeof error === "string") return error;

  return "Something went wrong";
}

export const isAfter = (a: DateTime, b: DateTime) => a > b;

export function getTime(dateString: string) {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Unknown time";

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatMessageDate(dateString: string) {
  const date = new Date(dateString);

  if (isNaN(date.getTime())) return "Unknown time";

  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear().toString().slice(-2);

  const time = getTime(dateString);

  if (isToday(date)) {
    return time;
  } else if (isYesterday(date)) {
    return `Yesterday at ${time}`;
  } else {
    return `${day}/${month}/${year}, ${time}`;
  }
}

export function isSameGroup(
  prev: Message | undefined,
  curr: Message,
  minutesWindow = 5,
) {
  if (!prev) return false;
  if (prev.user !== curr.user) return false;

  const diffInMinutes =
    (new Date(curr.created).getTime() - new Date(prev.created).getTime()) /
    (1000 * 60);

  return diffInMinutes <= minutesWindow;
}

export function groupReactionsByMessage(
  reactions: Reaction[] | undefined,
): Map<string, Reaction[]> {
  const map = new Map<string, Reaction[]>();

  for (const r of reactions ?? []) {
    const existing = map.get(r.message) ?? [];
    existing.push(r);
    map.set(r.message, existing);
  }

  return map;
}

export function groupReactionsByEmoji(
  reactions: Reaction[],
  currentUserId: string | undefined,
) {
  const map = new Map<string, Reaction[]>();

  for (const r of reactions) {
    const list = map.get(r.emoji) ?? [];
    list.push(r);
    map.set(r.emoji, list);
  }

  return [...map.entries()].map(([emoji, list]) => ({
    emoji,
    count: list.length,
    reactedByMe: list.some((r) => r.user === currentUserId),
  }));
}

export const parseMentions = (mentions: User[], content: string) => {
  const names = mentions
    .map((u) => u.name)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  if (names.length === 0) return [content];

  const escaped = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp(
    `(@(?:${escaped.join("|")})(?![\\p{L}\\p{N}_]))`,
    "gu",
  );

  return content.split(pattern);
};
