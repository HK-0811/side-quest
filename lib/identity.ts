import type { UserSummary } from "@/lib/types";

export type StoredIdentity = UserSummary;

export const SIDEQUEST_USER_EVENT = "sidequest:user-updated";

export const SIDEQUEST_STORAGE_KEYS = {
  user: "sq_user",
  userId: "sq_user_id",
  handle: "sq_handle",
  emoji: "sq_emoji",
} as const;

export const HANDLE_PATTERN = /^[A-Za-z0-9_]{3,20}$/;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
let cachedIdentityRaw: string | null | undefined;
let cachedIdentityValue: StoredIdentity | null = null;

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export function isValidEmojiChoice(value: string): boolean {
  const trimmed = value.trim();

  if (!trimmed || Array.from(trimmed).length > 8) {
    return false;
  }

  return /[\p{Extended_Pictographic}\p{Emoji_Presentation}]/u.test(trimmed);
}

export function isValidHandle(value: string): boolean {
  return HANDLE_PATTERN.test(value.trim());
}

export function isStoredIdentity(value: unknown): value is StoredIdentity {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<StoredIdentity>;

  return (
    typeof candidate.id === "string" &&
    isUuid(candidate.id) &&
    typeof candidate.handle === "string" &&
    isValidHandle(candidate.handle) &&
    typeof candidate.emoji === "string" &&
    isValidEmojiChoice(candidate.emoji)
  );
}

export function createIdentityDraft(handle = "", emoji = "🎮"): StoredIdentity {
  return {
    id: crypto.randomUUID(),
    handle,
    emoji,
  };
}

function canUseLocalStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function updateIdentityCache(raw: string | null | undefined, identity: StoredIdentity | null) {
  cachedIdentityRaw = raw;
  cachedIdentityValue = identity;
}

export function getStoredIdentity(): StoredIdentity | null {
  if (!canUseLocalStorage()) {
    return null;
  }

  const rawIdentity = window.localStorage.getItem(SIDEQUEST_STORAGE_KEYS.user);

  if (rawIdentity === cachedIdentityRaw) {
    return cachedIdentityValue;
  }

  if (!rawIdentity) {
    updateIdentityCache(rawIdentity, null);
    return null;
  }

  try {
    const parsedIdentity = JSON.parse(rawIdentity) as unknown;

    if (isStoredIdentity(parsedIdentity)) {
      updateIdentityCache(rawIdentity, parsedIdentity);
      return parsedIdentity;
    }
  } catch {
    clearStoredIdentity();
  }

  const legacyId = window.localStorage.getItem(SIDEQUEST_STORAGE_KEYS.userId);
  const legacyHandle = window.localStorage.getItem(SIDEQUEST_STORAGE_KEYS.handle);
  const legacyEmoji = window.localStorage.getItem(SIDEQUEST_STORAGE_KEYS.emoji);

  if (
    legacyId &&
    legacyHandle &&
    legacyEmoji &&
    isStoredIdentity({ id: legacyId, handle: legacyHandle, emoji: legacyEmoji })
  ) {
    const legacyIdentity = {
      id: legacyId,
      handle: legacyHandle,
      emoji: legacyEmoji,
    };

    setStoredIdentity(legacyIdentity);
    updateIdentityCache(JSON.stringify(legacyIdentity), legacyIdentity);
    return legacyIdentity;
  }

  updateIdentityCache(rawIdentity, null);
  return null;
}

export function getStoredUserId(): string | null {
  if (!canUseLocalStorage()) {
    return null;
  }

  const storedId = window.localStorage.getItem(SIDEQUEST_STORAGE_KEYS.userId);

  if (storedId && isUuid(storedId)) {
    return storedId;
  }

  return getStoredIdentity()?.id ?? null;
}

export function setStoredIdentity(identity: StoredIdentity): void {
  if (!canUseLocalStorage()) {
    return;
  }

  const rawIdentity = JSON.stringify(identity);

  window.localStorage.setItem(SIDEQUEST_STORAGE_KEYS.user, rawIdentity);
  window.localStorage.setItem(SIDEQUEST_STORAGE_KEYS.userId, identity.id);
  window.localStorage.setItem(SIDEQUEST_STORAGE_KEYS.handle, identity.handle);
  window.localStorage.setItem(SIDEQUEST_STORAGE_KEYS.emoji, identity.emoji);
  updateIdentityCache(rawIdentity, identity);
  window.dispatchEvent(new CustomEvent<StoredIdentity>(SIDEQUEST_USER_EVENT, { detail: identity }));
}

export function clearStoredIdentity(): void {
  if (!canUseLocalStorage()) {
    return;
  }

  window.localStorage.removeItem(SIDEQUEST_STORAGE_KEYS.user);
  window.localStorage.removeItem(SIDEQUEST_STORAGE_KEYS.userId);
  window.localStorage.removeItem(SIDEQUEST_STORAGE_KEYS.handle);
  window.localStorage.removeItem(SIDEQUEST_STORAGE_KEYS.emoji);
  updateIdentityCache(null, null);
  window.dispatchEvent(new CustomEvent(SIDEQUEST_USER_EVENT));
}

export function buildIdentityHeaders(
  identity?: StoredIdentity | string | null,
  headers?: HeadersInit,
): Headers {
  const resolvedHeaders = new Headers(headers);
  const userId =
    typeof identity === "string"
      ? identity
      : identity?.id ?? getStoredIdentity()?.id ?? getStoredUserId();

  if (userId && isUuid(userId)) {
    resolvedHeaders.set("x-user-id", userId);
  }

  return resolvedHeaders;
}

export function getUserIdFromHeaders(headers: Headers | HeadersInit): string | null {
  const resolvedHeaders = headers instanceof Headers ? headers : new Headers(headers);
  const userId = resolvedHeaders.get("x-user-id");

  return userId && isUuid(userId) ? userId : null;
}
