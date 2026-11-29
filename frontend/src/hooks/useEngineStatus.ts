// ─── src/hooks/useEngineStatus.ts ────────────────────────────────────────────
import { useEffect, useState } from "react";
import { API_URL } from "../api/http";

export type EngineStatus = "checking" | "online" | "offline";

// Render's free tier can take ~50s to wake up, so the first request gets a long timeout.
const REQUEST_TIMEOUT_MS = 70_000;
const RETRY_DELAY_MS = 10_000;
// Keep showing "waking up" for this long before admitting the engine is offline.
const GIVE_UP_AFTER_MS = 120_000;

// Checks /health on mount and retries until the backend answers.
// There is no periodic polling after the first success, so an open tab
// doesn't keep the free-tier server awake.
export function useEngineStatus(): EngineStatus {
  const [status, setStatus] = useState<EngineStatus>("checking");

  useEffect(() => {
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let controller: AbortController | undefined;
    const startedAt = Date.now();

    async function check() {
      controller = new AbortController();
      const timeout = setTimeout(() => controller?.abort(), REQUEST_TIMEOUT_MS);
      try {
        const res = await fetch(`${API_URL}/health`, { signal: controller.signal });
        if (!cancelled && res.ok) {
          setStatus("online");
          return;
        }
      } catch {
        // network failure or timeout: handled below
      } finally {
        clearTimeout(timeout);
      }

      if (cancelled) return;
      if (Date.now() - startedAt > GIVE_UP_AFTER_MS) setStatus("offline");
      retryTimer = setTimeout(check, RETRY_DELAY_MS);
    }

    check();

    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
      controller?.abort();
    };
  }, []);

  return status;
}