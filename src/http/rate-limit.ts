export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

export interface RateLimiter {
  check(key: string): { allowed: boolean; retryAfterSeconds: number };
}

export function createRateLimiter(config: RateLimitConfig): RateLimiter {
  const buckets = new Map<string, number[]>();

  return {
    check(key: string) {
      const now = Date.now();
      const cutoff = now - config.windowMs;
      const timestamps = (buckets.get(key) ?? []).filter((ts) => ts > cutoff);

      if (timestamps.length >= config.maxRequests) {
        const oldest = timestamps[0] ?? now;
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((oldest + config.windowMs - now) / 1000),
        );
        buckets.set(key, timestamps);
        return { allowed: false, retryAfterSeconds };
      }

      timestamps.push(now);
      buckets.set(key, timestamps);

      // Keep memory bounded under high cardinality
      if (buckets.size > 5000) {
        for (const [bucketKey, vals] of buckets.entries()) {
          if (vals.every((ts) => ts <= cutoff)) {
            buckets.delete(bucketKey);
          }
        }
      }

      return { allowed: true, retryAfterSeconds: 0 };
    },
  };
}
