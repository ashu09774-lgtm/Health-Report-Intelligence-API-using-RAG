import type { AskResponse, UploadResponse } from "@/types/report";
import { createClient } from "@/lib/supabase/client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * Build the Authorization header from the current Supabase session.
 * The backend verifies this token to scope every request to the logged-in user.
 */
async function authHeader(): Promise<Record<string, string>> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error("You must be signed in to do that.");
  }

  return { Authorization: `Bearer ${session.access_token}` };
}

/** Turn a failed fetch Response into a readable Error message. */
async function toError(response: Response, fallback: string): Promise<Error> {
  try {
    const data = await response.json();
    if (data?.detail) return new Error(String(data.detail));
  } catch {
    // ignore — body was not JSON
  }
  return new Error(fallback);
}

/** Upload a health report (PDF/TXT) and return the full analysis. */
export async function uploadReport(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/upload-report`, {
    method: "POST",
    headers: await authHeader(),
    body: formData,
  });

  if (!response.ok) {
    throw await toError(response, "Upload failed. Please try again.");
  }

  return response.json();
}

/** Ask a question about a previously uploaded report. */
export async function askReport(
  reportId: string,
  question: string
): Promise<AskResponse> {
  const response = await fetch(`${API_URL}/ask-report`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(await authHeader()),
    },
    body: JSON.stringify({ report_id: reportId, question }),
  });

  if (!response.ok) {
    throw await toError(response, "Could not get an answer. Please try again.");
  }

  return response.json();
}
