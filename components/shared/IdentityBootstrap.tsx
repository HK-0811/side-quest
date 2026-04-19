"use client";

import { useEffect } from "react";

import { ApiClientError, apiPost } from "@/lib/api";
import { clearStoredIdentity, getStoredIdentity, setStoredIdentity } from "@/lib/identity";

type BootstrapUser = {
  id: string;
  handle: string;
  emoji: string;
};

export function IdentityBootstrap() {
  useEffect(() => {
    let cancelled = false;

    async function syncIdentity() {
      const identity = getStoredIdentity();

      if (!identity) {
        return;
      }

      try {
        const syncedUser = await apiPost<BootstrapUser>("/api/users", identity, {
          identity: null,
        });

        if (cancelled) {
          return;
        }

        if (
          syncedUser.id !== identity.id ||
          syncedUser.handle !== identity.handle ||
          syncedUser.emoji !== identity.emoji
        ) {
          setStoredIdentity(syncedUser);
        }
      } catch (error) {
        if (cancelled) {
          return;
        }

        if (
          error instanceof ApiClientError &&
          ["HANDLE_TAKEN", "INVALID_HANDLE", "PROFANITY"].includes(error.code)
        ) {
          clearStoredIdentity();
        }
      }
    }

    void syncIdentity();

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
