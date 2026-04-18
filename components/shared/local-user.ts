import {
  HANDLE_PATTERN,
  SIDEQUEST_USER_EVENT,
  createIdentityDraft,
  getStoredIdentity,
  setStoredIdentity,
  type StoredIdentity,
} from "@/lib/identity";

export type SideQuestUser = StoredIdentity;
export { HANDLE_PATTERN, SIDEQUEST_USER_EVENT };

export function sanitizeHandleInput(value: string) {
  return value.replace(/[^A-Za-z0-9_]/g, "").slice(0, 20);
}

export function readStoredUser(): SideQuestUser | null {
  return getStoredIdentity();
}

export function createGuestUser(handle: string, emoji: string): SideQuestUser {
  return createIdentityDraft(handle, emoji);
}

export function persistUser(user: SideQuestUser) {
  if (typeof window === "undefined") {
    return;
  }

  setStoredIdentity(user);
}
