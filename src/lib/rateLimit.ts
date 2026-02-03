type RateLimitResult = {
  allowed: boolean
  retryAfterMs: number
}

export function checkRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  if (typeof window === 'undefined') {
    return { allowed: true, retryAfterMs: 0 }
  }

  const storageKey = `rl:${key}`
  const now = Date.now()
  const raw = localStorage.getItem(storageKey)
  const timestamps: number[] = raw ? JSON.parse(raw) : []

  const recent = timestamps.filter((t) => now - t < windowMs)

  if (recent.length >= limit) {
    const earliest = Math.min(...recent)
    const retryAfterMs = windowMs - (now - earliest)
    return { allowed: false, retryAfterMs }
  }

  recent.push(now)
  localStorage.setItem(storageKey, JSON.stringify(recent))

  return { allowed: true, retryAfterMs: 0 }
}
