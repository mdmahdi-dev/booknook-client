import { getJwtToken } from "@/lib/auth-client";
import type {
  Book,
  Borrow,
  CreateBookInput,
  UpdateBookInput,
} from "@/lib/types";

const FALLBACK_API_URL = "http://localhost:5000";

/** Base URL of the sibling Express API. Configure via NEXT_PUBLIC_API_URL. */
export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL?.trim() || FALLBACK_API_URL
).replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

const STATUS_MESSAGES: Record<number, string> = {
  400: "Some of the details were not valid. Please review the form.",
  401: "Your session has expired. Please sign in again.",
  403: "You do not have permission to do that.",
  404: "We couldn't find what you were looking for.",
  409: "That action conflicts with the current state. Please refresh and try again.",
  503: "The library service is temporarily unavailable. Please try again shortly.",
};

async function toApiError(response: Response): Promise<ApiError> {
  let message = STATUS_MESSAGES[response.status] ?? "Request failed.";

  try {
    const data: unknown = await response.json();
    if (
      data &&
      typeof data === "object" &&
      "error" in data &&
      data.error &&
      typeof data.error === "object" &&
      "message" in data.error &&
      typeof data.error.message === "string" &&
      data.error.message.trim()
    ) {
      message = data.error.message;
    }
  } catch {
    // Non-JSON error body: keep the status fallback message.
  }

  return new ApiError(response.status, message);
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string;
  signal?: AbortSignal;
};

async function request<T>(
  path: string,
  { method = "GET", body, token, signal }: RequestOptions = {}
): Promise<T> {
  const headers = new Headers();
  let payload: BodyInit | undefined;

  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    payload = JSON.stringify(body);
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: payload,
      signal,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    throw new ApiError(
      0,
      "Could not reach the BookNook API. Make sure the server is running and NEXT_PUBLIC_API_URL is correct."
    );
  }

  if (!response.ok) {
    throw await toApiError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  try {
    return (await response.json()) as T;
  } catch {
    return undefined as T;
  }
}

/**
 * Ask Better Auth for a real, JWKS-verifiable JWT. The Express API verifies it
 * with the published JWKS, so this must never be replaced by a session cookie
 * or a hand-built token.
 */
async function requireToken(): Promise<string> {
  try {
    const token = await getJwtToken();

    if (!token) {
      throw new ApiError(401, "Please sign in to continue.");
    }

    return token;
  } catch (error) {
    if (isApiError(error)) {
      throw error;
    }

    throw new ApiError(
      401,
      "Your session has expired. Please sign in again."
    );
  }
}

/* ------------------------------- Books ---------------------------------- */

export function getBooks(signal?: AbortSignal): Promise<Book[]> {
  return request<Book[]>("/api/books", { signal });
}

export function getBook(id: string, signal?: AbortSignal): Promise<Book> {
  return request<Book>(`/api/books/${encodeURIComponent(id)}`, { signal });
}

export async function createBook(input: CreateBookInput): Promise<Book> {
  const token = await requireToken();
  return request<Book>("/api/books", { method: "POST", token, body: input });
}

export async function updateBook(
  id: string,
  input: UpdateBookInput
): Promise<Book> {
  const token = await requireToken();
  return request<Book>(`/api/books/${encodeURIComponent(id)}`, {
    method: "PATCH",
    token,
    body: input,
  });
}

export async function deleteBook(id: string): Promise<{ message: string }> {
  const token = await requireToken();
  return request<{ message: string }>(
    `/api/books/${encodeURIComponent(id)}`,
    { method: "DELETE", token }
  );
}

/* ------------------------------ Borrows --------------------------------- */

export async function getBorrows(signal?: AbortSignal): Promise<Borrow[]> {
  const token = await requireToken();
  return request<Borrow[]>("/api/borrows", { token, signal });
}

export async function borrowBook(bookId: string): Promise<Borrow> {
  const token = await requireToken();
  return request<Borrow>("/api/borrows", {
    method: "POST",
    token,
    body: { bookId },
  });
}

export async function returnBorrow(borrowId: string): Promise<Borrow> {
  const token = await requireToken();
  return request<Borrow>(`/api/borrows/${encodeURIComponent(borrowId)}`, {
    method: "DELETE",
    token,
  });
}

/* ------------------------------- Uploads -------------------------------- */

/** Upload a cover through our server route so the imgbb key stays private. */
export async function uploadBookCover(file: File): Promise<string> {
  const form = new FormData();
  form.append("image", file);

  const data = await request<{ url: string }>("/api/upload", {
    method: "POST",
    body: form,
  });

  return data.url;
}
