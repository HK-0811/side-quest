import { NextRequest, NextResponse } from "next/server";

type RateLimitRule = {
  name: string;
  limit: number;
  windowMs: number;
  matches: (request: NextRequest) => boolean;
};

type RateLimitBucket = {
  count: number;
  resetAt: number;
};

const RATE_LIMIT_RULES: RateLimitRule[] = [
  {
    name: "user-create",
    limit: 10,
    windowMs: 60_000,
    matches: (request) => request.method === "POST" && request.nextUrl.pathname === "/api/users",
  },
  {
    name: "quest-write",
    limit: 15,
    windowMs: 60_000,
    matches: (request) => request.method === "POST" && request.nextUrl.pathname === "/api/quests",
  },
  {
    name: "completion-write",
    limit: 15,
    windowMs: 60_000,
    matches: (request) => request.method === "POST" && request.nextUrl.pathname === "/api/completions",
  },
  {
    name: "comment-write",
    limit: 20,
    windowMs: 60_000,
    matches: (request) =>
      request.method === "POST" && /^\/api\/completions\/[^/]+\/comments$/.test(request.nextUrl.pathname),
  },
  {
    name: "vote-write",
    limit: 40,
    windowMs: 60_000,
    matches: (request) =>
      request.method === "POST" &&
      (/^\/api\/completions\/[^/]+\/vote$/.test(request.nextUrl.pathname) ||
        /^\/api\/quests\/[^/]+\/vote$/.test(request.nextUrl.pathname)),
  },
  {
    name: "upload-write",
    limit: 10,
    windowMs: 60_000,
    matches: (request) => request.method === "POST" && request.nextUrl.pathname === "/api/upload",
  },
];

const globalRateLimitStore = globalThis as typeof globalThis & {
  __sidequestRateLimitStore?: Map<string, RateLimitBucket>;
};

function getRateLimitStore(): Map<string, RateLimitBucket> {
  if (!globalRateLimitStore.__sidequestRateLimitStore) {
    globalRateLimitStore.__sidequestRateLimitStore = new Map<string, RateLimitBucket>();
  }

  return globalRateLimitStore.__sidequestRateLimitStore;
}

function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() ?? "0.0.0.0";
  }

  return request.headers.get("x-real-ip") ?? "0.0.0.0";
}

function applyRateLimit(rule: RateLimitRule, ip: string) {
  const store = getRateLimitStore();
  const now = Date.now();
  const key = `${rule.name}:${ip}`;
  const existingBucket = store.get(key);

  if (!existingBucket || existingBucket.resetAt <= now) {
    const nextBucket: RateLimitBucket = {
      count: 1,
      resetAt: now + rule.windowMs,
    };

    store.set(key, nextBucket);

    return {
      allowed: true,
      remaining: Math.max(rule.limit - nextBucket.count, 0),
      resetAt: nextBucket.resetAt,
    };
  }

  if (existingBucket.count >= rule.limit) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: existingBucket.resetAt,
    };
  }

  existingBucket.count += 1;
  store.set(key, existingBucket);

  return {
    allowed: true,
    remaining: Math.max(rule.limit - existingBucket.count, 0),
    resetAt: existingBucket.resetAt,
  };
}

function matchRule(request: NextRequest): RateLimitRule | null {
  for (const rule of RATE_LIMIT_RULES) {
    if (rule.matches(request)) {
      return rule;
    }
  }

  return null;
}

function withRequestIpHeader(request: NextRequest, ip: string) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-sq-ip", ip);

  return requestHeaders;
}

export function proxy(request: NextRequest) {
  const ip = getClientIp(request);
  const requestHeaders = withRequestIpHeader(request, ip);
  const rule = matchRule(request);

  if (!rule) {
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  const result = applyRateLimit(rule, ip);

  if (!result.allowed) {
    return NextResponse.json(
      {
        error: "Rate limit exceeded. Try again in a minute.",
        code: "RATE_LIMITED",
      },
      {
        status: 429,
        headers: {
          "x-ratelimit-limit": String(rule.limit),
          "x-ratelimit-remaining": String(result.remaining),
          "x-ratelimit-reset": String(result.resetAt),
        },
      },
    );
  }

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set("x-ratelimit-limit", String(rule.limit));
  response.headers.set("x-ratelimit-remaining", String(result.remaining));
  response.headers.set("x-ratelimit-reset", String(result.resetAt));

  return response;
}

export const config = {
  matcher: ["/api/:path*"],
};
