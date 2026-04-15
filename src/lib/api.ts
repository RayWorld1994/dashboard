// src/lib/api.ts
//
// A thin wrapper around fetch that:
//   - Always talks to the right API base URL (from VITE_API_URL env var or localhost:3000)
//   - Automatically adds the Authorization header when a token is stored
//   - Parses JSON responses
//
// Having one place for API calls makes it easy to change the base URL later
// (e.g. when you deploy to production).

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

// Read the JWT token from localStorage.
// Returns null if the user is not logged in.
function getToken(): string | null {
  return localStorage.getItem("token");
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: BodyInit | null | Record<string, unknown> | unknown[];
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const token = getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  // Attach the token to every request if the user is logged in.
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await response.json();

  // If the server returned an error status, throw so callers can catch it.
  if (!response.ok) {
    throw new Error(data.error ?? "An unexpected error occurred.");
  }

  return data as T;
}
