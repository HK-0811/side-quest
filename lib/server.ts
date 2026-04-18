import { NextRequest, NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";

import { getSiteUrl } from "@/lib/env";
import { isUuid } from "@/lib/identity";
import { createSupabaseAdminClient } from "@/lib/supabase";
import type { ApiError, PaginationMeta, User } from "@/lib/types";

interface SupabaseLikeError {
  code?: string;
  details?: string | null;
  hint?: string | null;
  message: string;
}

export class ApiRouteError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiRouteError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function isSupabaseLikeError(error: unknown): error is SupabaseLikeError {
  return (
    !!error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as Record<string, unknown>).message === "string"
  );
}

export function jsonResponse<T>(payload: T, init?: ResponseInit): NextResponse<T> {
  return NextResponse.json(payload, init);
}

export function jsonError(
  status: number,
  code: string,
  error: string,
  details?: unknown,
): NextResponse<ApiError> {
  const payload: ApiError = details === undefined ? { error, code } : { error, code, details };

  return NextResponse.json(payload, { status });
}

export function handleRouteError(error: unknown): NextResponse<ApiError> {
  if (error instanceof ApiRouteError) {
    return jsonError(error.status, error.code, error.message, error.details);
  }

  if (error instanceof ZodError) {
    const firstIssue = error.issues[0];

    return jsonError(
      400,
      "INVALID_REQUEST",
      firstIssue?.message ?? "Request validation failed.",
      error.flatten(),
    );
  }

  if (isSupabaseLikeError(error)) {
    return jsonError(
      500,
      error.code ?? "SUPABASE_ERROR",
      error.message,
      error.details ?? error.hint ?? undefined,
    );
  }

  console.error(error);
  return jsonError(500, "INTERNAL_ERROR", "Something went wrong.");
}

export async function parseJsonBody<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    throw new ApiRouteError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  return schema.parse(body);
}

export function parseSearchParams<T>(
  request: NextRequest | Request,
  schema: ZodType<T>,
): T {
  const url = request instanceof NextRequest ? request.nextUrl : new URL(request.url);

  return schema.parse(Object.fromEntries(url.searchParams.entries()));
}

export function getRequestIp(request: NextRequest | Request): string {
  const forwardedFor = request.headers.get("x-sq-ip") ?? request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() ?? "0.0.0.0";
  }

  return request.headers.get("x-real-ip") ?? "0.0.0.0";
}

export function getRequestUserId(request: NextRequest | Request): string | null {
  const userId = request.headers.get("x-user-id")?.trim();

  return userId && isUuid(userId) ? userId : null;
}

export async function requireUserById(userId: string): Promise<User> {
  if (!isUuid(userId)) {
    throw new ApiRouteError(400, "INVALID_USER_ID", "User ID must be a valid UUID.");
  }

  const adminClient = createSupabaseAdminClient();
  const { data, error } = await adminClient.from("users").select("*").eq("id", userId).maybeSingle();

  if (error) {
    throw new ApiRouteError(500, error.code ?? "USER_LOOKUP_FAILED", error.message, error.details);
  }

  if (!data) {
    throw new ApiRouteError(401, "UNKNOWN_USER", "No user found for the supplied x-user-id.");
  }

  return data;
}

export async function requireUser(request: NextRequest | Request): Promise<User> {
  const userId = getRequestUserId(request);

  if (!userId) {
    throw new ApiRouteError(401, "USER_REQUIRED", "A valid x-user-id header is required.");
  }

  return requireUserById(userId);
}

export async function getOptionalValidatedUser(
  request: NextRequest | Request,
): Promise<User | null> {
  const userId = getRequestUserId(request);

  if (!userId) {
    return null;
  }

  try {
    return await requireUserById(userId);
  } catch {
    return null;
  }
}

export function assertFound<T>(
  value: T | null | undefined,
  code: string,
  message: string,
): asserts value is T {
  if (value == null) {
    throw new ApiRouteError(404, code, message);
  }
}

export function assertNotSelfAction(
  actorUserId: string,
  targetUserId: string | null,
  code: string,
  message: string,
): void {
  if (targetUserId && actorUserId === targetUserId) {
    throw new ApiRouteError(403, code, message);
  }
}

export function createPaginationMeta(
  limit: number,
  offset: number,
  returnedCount: number,
): PaginationMeta {
  return {
    limit,
    offset,
    next_offset: returnedCount < limit ? null : offset + returnedCount,
  };
}

export function buildAbsoluteUrl(path: string): string {
  return new URL(path.startsWith("/") ? path : `/${path}`, getSiteUrl()).toString();
}

export async function requireRouteParam(
  paramsPromise: Promise<Record<string, string | string[] | undefined>> | undefined,
  key: string,
): Promise<string> {
  const params = await paramsPromise;
  const rawValue = params?.[key];
  const value = Array.isArray(rawValue) ? rawValue[0] : rawValue;

  if (!value) {
    throw new ApiRouteError(400, "INVALID_ROUTE_PARAM", `Missing route parameter: ${key}.`);
  }

  return value;
}

export async function requireUuidRouteParam(
  paramsPromise: Promise<Record<string, string | string[] | undefined>> | undefined,
  key: string,
  code = "INVALID_ID",
): Promise<string> {
  const value = await requireRouteParam(paramsPromise, key);

  if (!isUuid(value)) {
    throw new ApiRouteError(400, code, `${key} must be a valid UUID.`);
  }

  return value;
}
