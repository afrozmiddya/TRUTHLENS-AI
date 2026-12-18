"""In-memory sliding-window rate limiter per client IP."""

import time
from collections import defaultdict, deque
from typing import Deque, Dict
from fastapi import HTTPException, Request


class RateLimiter:
    def __init__(self, max_requests_per_minute: int = 60) -> None:
        self.max_requests = max_requests_per_minute
        self.window_seconds = 60.0
        self._hits: Dict[str, Deque[float]] = defaultdict(deque)

    def check(self, request: Request) -> None:
        if self.max_requests <= 0:
            return
        client_ip = request.client.host if request.client else "unknown"
        now = time.monotonic()
        bucket = self._hits[client_ip]

        while bucket and (now - bucket[0]) > self.window_seconds:
            bucket.popleft()

        if len(bucket) >= self.max_requests:
            raise HTTPException(
                status_code=429,
                detail={
                    "code": "RATE_LIMIT_EXCEEDED",
                    "message": "Too many requests. Please wait a moment and try again.",
                },
            )
        bucket.append(now)
