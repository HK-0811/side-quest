import { buildIdentityHeaders, getStoredIdentity, type StoredIdentity } from "@/lib/identity";
import { getSiteUrl } from "@/lib/env";
import type { ApiError, UploadResponse } from "@/lib/types";

type ApiRequestBody = BodyInit | FormData | URLSearchParams | Record<string, unknown> | undefined;

export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export interface ApiFetchOptions<TBody = ApiRequestBody>
  extends Omit<RequestInit, "body" | "headers"> {
  body?: TBody;
  headers?: HeadersInit;
  identity?: StoredIdentity | string | null;
}

function resolveApiUrl(path: string): string {
  if (/^https?:\/\//.test(path)) {
    return path;
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  if (typeof window !== "undefined") {
    return normalizedPath;
  }

  return new URL(normalizedPath, getSiteUrl()).toString();
}

function isBodyInit(value: unknown): value is BodyInit | FormData | URLSearchParams {
  return (
    value instanceof Blob ||
    value instanceof ArrayBuffer ||
    ArrayBuffer.isView(value) ||
    value instanceof FormData ||
    value instanceof URLSearchParams ||
    typeof value === "string"
  );
}

async function readResponse<TResponse>(response: Response): Promise<TResponse> {
  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json")
    ? ((await response.json()) as TResponse | ApiError)
    : await response.text();

  if (!response.ok) {
    const errorPayload =
      typeof payload === "string"
        ? ({ error: payload, code: "HTTP_ERROR" } satisfies ApiError)
        : (payload as ApiError);

    throw new ApiClientError(
      response.status,
      errorPayload.code ?? "HTTP_ERROR",
      errorPayload.error ?? "Request failed.",
      errorPayload.details,
    );
  }

  return payload as TResponse;
}

export async function apiFetch<TResponse, TBody = ApiRequestBody>(
  path: string,
  options: ApiFetchOptions<TBody> = {},
): Promise<TResponse> {
  const { body, headers, identity, method, ...init } = options;
  const resolvedHeaders = buildIdentityHeaders(identity ?? getStoredIdentity(), headers);

  let resolvedBody: BodyInit | undefined;

  if (body !== undefined) {
    if (isBodyInit(body)) {
      resolvedBody = body;
    } else {
      resolvedHeaders.set("content-type", "application/json");
      resolvedBody = JSON.stringify(body);
    }
  }

  const response = await fetch(resolveApiUrl(path), {
    ...init,
    method: method ?? (body === undefined ? "GET" : "POST"),
    headers: resolvedHeaders,
    body: resolvedBody,
  });

  return readResponse<TResponse>(response);
}

export function apiGet<TResponse>(
  path: string,
  options: Omit<ApiFetchOptions, "body" | "method"> = {},
): Promise<TResponse> {
  return apiFetch<TResponse>(path, { ...options, method: "GET" });
}

export function apiPost<TResponse, TBody = ApiRequestBody>(
  path: string,
  body: TBody,
  options: Omit<ApiFetchOptions<TBody>, "body" | "method"> = {},
): Promise<TResponse> {
  return apiFetch<TResponse, TBody>(path, { ...options, method: "POST", body });
}

export function uploadEvidence(
  file: File,
  identity?: StoredIdentity | string | null,
): Promise<UploadResponse> {
  const formData = new FormData();
  formData.set("file", file);

  return apiPost<UploadResponse, FormData>("/api/upload", formData, { identity });
}
