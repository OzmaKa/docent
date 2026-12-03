
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request


class RateLimiter:
    """In-memory sliding-window limiter, keyed by client IP.

    State lives in this process only: it resets on restart and is not shared
    between workers. Fine for one process (WEB_CONCURRENCY=1), not for several.
    The check is async with no awaits inside, so it runs on the event loop in one
    step and needs no lock.
    """

    def __init__(self, max_requests: int, window_seconds: int):
        self.max_requests = max_requests
        self.window = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    async def __call__(self, request: Request) -> None:
        ip = request.client.host if request.client else "unknown"
        now = time.monotonic()
        hits = self._hits[ip]

        # forget requests that fell out of the window
        while hits and now - hits[0] >= self.window:
            hits.popleft()

        if len(hits) >= self.max_requests:
            retry_after = int(self.window - (now - hits[0])) + 1
            raise HTTPException(
                status_code=429,
                detail=f"Too many requests. Try again in {retry_after} seconds.",
                headers={"Retry-After": str(retry_after)},
            )

        hits.append(now)

        # keep memory bounded: drop IPs with no recent hits
        if len(self._hits) > 10_000:
            self._cleanup(now)

    def _cleanup(self, now: float) -> None:
        stale = [ip for ip, h in self._hits.items() if not h or now - h[-1] >= self.window]
        for ip in stale:
            del self._hits[ip]


# One bucket per kind of cost. Both /query endpoints share query_limiter,
# both /ingest endpoints share ingest_limiter.
query_limiter = RateLimiter(max_requests=10, window_seconds=60)
ingest_limiter = RateLimiter(max_requests=5, window_seconds=3600)