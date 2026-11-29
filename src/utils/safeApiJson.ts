/**
 * Safely parses a JSON response from an API endpoint.
 * Returns null instead of throwing a SyntaxError when the server/proxy
 * returns non-OK status or HTML (e.g. "<!doctype html>").
 */
export async function parseJsonResponse<T = unknown>(res: Response): Promise<T | null> {
  if (!res.ok) {
    return null;
  }
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return null;
  }
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
