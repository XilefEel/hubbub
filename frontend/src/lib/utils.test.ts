import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ClientResponseError } from "pocketbase";
import { ConnectionError } from "livekit-client";
import type { DateTime, Message, Reaction, User } from "./types";
import {
  formatMessageDate,
  getErrorMessage,
  getTime,
  groupReactionsByEmoji,
  groupReactionsByMessage,
  isAfter,
  isNotFoundError,
  isSameGroup,
  isUniqueConstraintError,
  parseMentions,
} from "./utils";

const responseError = (
  status: number,
  response: Record<string, unknown> = {},
  isAbort = false,
) =>
  new ClientResponseError({
    status,
    response,
    isAbort,
  });

const message = (user: string, created: string): Message => ({
  id: `${user}-${created}`,
  collectionId: "messages",
  collectionName: "messages",
  created: created as DateTime,
  updated: created as DateTime,
  content: "message",
  user,
});

const reaction = (
  id: string,
  messageId: string,
  user: string,
  emoji: string,
): Reaction => ({
  id,
  collectionId: "reactions",
  collectionName: "reactions",
  created: "2024-01-01T00:00:00Z" as DateTime,
  updated: "2024-01-01T00:00:00Z" as DateTime,
  message: messageId,
  user,
  emoji,
});

const user = (name: string): User => ({
  id: name,
  collectionId: "users",
  collectionName: "users",
  created: "2024-01-01T00:00:00Z" as DateTime,
  updated: "2024-01-01T00:00:00Z" as DateTime,
  name,
  email: `${name}@example.com`,
});

const formatTime = (date: Date) =>
  date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

describe("isUniqueConstraintError", () => {
  it("returns true only for a 400 with a unique error", () => {
    expect(
      isUniqueConstraintError(
        responseError(400, { data: { email: { code: "unique" } } }),
      ),
    ).toBe(true);

    expect(
      isUniqueConstraintError(
        responseError(400, { data: { email: { code: "invalid" } } }),
      ),
    ).toBe(false);

    expect(
      isUniqueConstraintError(
        responseError(500, { data: { email: { code: "unique" } } }),
      ),
    ).toBe(false);

    expect(isUniqueConstraintError(new Error("unique"))).toBe(false);
  });
});

describe("isNotFoundError", () => {
  it.each([400, 404])("returns true for status %i", (status) => {
    expect(isNotFoundError(responseError(status))).toBe(true);
  });

  it("returns false for other errors", () => {
    expect(isNotFoundError(responseError(500))).toBe(false);
    expect(isNotFoundError(new Error("missing"))).toBe(false);
  });
});

describe("getErrorMessage", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([0, 502, 503, 504])(
    "returns the server unreachable message for status %i",
    (status) => {
      expect(getErrorMessage(responseError(status))).toBe(
        "Can't reach the server",
      );
    },
  );

  it.each([
    [400, "Invalid request"],
    [401, "You need to log in again"],
    [403, "You don't have permission to do that"],
    [404, "Not found"],
    [429, "Slow down a bit"],
    [500, "Something went wrong"],
  ])("returns the default message for status %i", (status, expected) => {
    expect(getErrorMessage(responseError(status))).toBe(expected);
  });

  it("prefers the server's message for a 400", () => {
    expect(
      getErrorMessage(responseError(400, { message: "Invalid email" })),
    ).toBe("Invalid email");
  });

  it("returns an empty string for aborts and cancellations", () => {
    expect(getErrorMessage(responseError(0, {}, true))).toBe("");
    expect(getErrorMessage(ConnectionError.cancelled("cancelled"))).toBe("");
  });

  it.each([
    [
      "an unreachable server",
      ConnectionError.serverUnreachable("offline"),
      "Can't connect to voice. Server unreachable",
    ],
    [
      "a denied join",
      ConnectionError.notAllowed("forbidden", 403),
      "You don't have permission to join this voice channel",
    ],
    [
      "a timeout",
      ConnectionError.timeout("timed out"),
      "Voice connection timed out",
    ],
    [
      "other connection errors",
      ConnectionError.internal("internal"),
      "Couldn't join voice channel",
    ],
  ])("returns a voice message for %s", (_case, error, expected) => {
    expect(getErrorMessage(error)).toBe(expected);
  });

  it("returns string errors unchanged", () => {
    expect(getErrorMessage("custom message")).toBe("custom message");
  });

  it("falls back for unknown values", () => {
    expect(getErrorMessage({ message: "hidden" })).toBe("Something went wrong");
  });

  it("logs the error", () => {
    const error = new Error("failure");
    getErrorMessage(error);
    expect(console.error).toHaveBeenCalledWith(error);
  });
});

describe("isAfter", () => {
  it("returns true only when the first date is later", () => {
    const earlier = "2024-01-01T00:00:00Z" as DateTime;
    const later = "2024-01-02T00:00:00Z" as DateTime;

    expect(isAfter(later, earlier)).toBe(true);
    expect(isAfter(earlier, earlier)).toBe(false);
    expect(isAfter(earlier, later)).toBe(false);
  });
});

describe("getTime", () => {
  it("formats a valid date", () => {
    const date = new Date(2024, 4, 15, 9, 7);
    expect(getTime(date.toISOString())).toMatch(/^9:07\sAM$/);
  });

  it('returns "Unknown time" for an invalid date', () => {
    expect(getTime("not a date")).toBe("Unknown time");
  });
});

describe("formatMessageDate", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2024, 4, 15, 12));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows only the time for today", () => {
    const date = new Date("2024-05-15T09:07:00");
    expect(formatMessageDate(date.toISOString())).toBe(formatTime(date));
  });

  it('prefixes "Yesterday at" for yesterday', () => {
    const date = new Date("2024-05-14T09:07:00");
    expect(formatMessageDate(date.toISOString())).toBe(
      `Yesterday at ${formatTime(date)}`,
    );
  });

  it("includes the date for older messages", () => {
    const date = new Date("2024-05-13T09:07:00");
    expect(formatMessageDate(date.toISOString())).toBe(
      `13/05/24, ${formatTime(date)}`,
    );
  });

  it("says yesterday just after midnight", () => {
    vi.setSystemTime(new Date("2024-05-15T00:05:00"));
    const date = new Date("2024-05-14T23:55:00");
    expect(formatMessageDate(date.toISOString())).toMatch(/^Yesterday at/);
  });

  it('returns "Unknown time" for an invalid date', () => {
    expect(formatMessageDate("not a date")).toBe("Unknown time");
  });
});

describe("isSameGroup", () => {
  const previous = message("user-1", "2024-01-01T12:00:00Z");

  it("returns false without a previous message", () => {
    expect(
      isSameGroup(undefined, message("user-1", "2024-01-01T12:01:00Z")),
    ).toBe(false);
  });

  it("returns false for different users", () => {
    expect(
      isSameGroup(previous, message("user-2", "2024-01-01T12:01:00Z")),
    ).toBe(false);
  });

  it("includes messages up to 5 minutes apart", () => {
    expect(
      isSameGroup(previous, message("user-1", "2024-01-01T12:05:00Z")),
    ).toBe(true);

    expect(
      isSameGroup(previous, message("user-1", "2024-01-01T12:05:01Z")),
    ).toBe(false);
  });

  it("respects a custom time window", () => {
    expect(
      isSameGroup(previous, message("user-1", "2024-01-01T12:06:00Z"), 10),
    ).toBe(true);
  });
});

describe("groupReactionsByMessage", () => {
  it("returns an empty map for undefined", () => {
    expect(groupReactionsByMessage(undefined)).toEqual(new Map());
  });

  it("groups reactions by message ID", () => {
    const first = reaction("r1", "m1", "u1", "👍");
    const second = reaction("r2", "m1", "u2", "❤️");
    const third = reaction("r3", "m2", "u1", "👍");

    expect(groupReactionsByMessage([first, second, third])).toEqual(
      new Map([
        ["m1", [first, second]],
        ["m2", [third]],
      ]),
    );
  });
});

describe("groupReactionsByEmoji", () => {
  const reactions = [
    reaction("r1", "m1", "me", "👍"),
    reaction("r2", "m1", "other", "👍"),
    reaction("r3", "m2", "other", "❤️"),
  ];

  it("counts reactions per emoji", () => {
    expect(groupReactionsByEmoji(reactions, "me")).toMatchObject([
      { emoji: "👍", count: 2 },
      { emoji: "❤️", count: 1 },
    ]);
  });

  it("flags the current user's reactions", () => {
    expect(groupReactionsByEmoji(reactions, "me")).toMatchObject([
      { reactedByMe: true },
      { reactedByMe: false },
    ]);
    expect(groupReactionsByEmoji(reactions, undefined)[0].reactedByMe).toBe(
      false,
    );
  });
});

describe("parseMentions", () => {
  it("returns the content unchanged without names", () => {
    expect(parseMentions([], "hello @Ada")).toEqual(["hello @Ada"]);
    expect(parseMentions([user("")], "hello @Ada")).toEqual(["hello @Ada"]);
  });

  it("prefers the longest matching name", () => {
    expect(
      parseMentions([user("Ann"), user("Anna")], "Hi @Anna and @Ann!"),
    ).toEqual(["Hi ", "@Anna", " and ", "@Ann", "!"]);
  });

  it("escapes regex characters in names", () => {
    expect(parseMentions([user("A+B")], "Hi @A+B")).toEqual([
      "Hi ",
      "@A+B",
      "",
    ]);
  });

  it("ignores names that are only part of a longer word", () => {
    expect(parseMentions([user("Ann")], "Hi @Annabel")).toEqual([
      "Hi @Annabel",
    ]);
  });
});
