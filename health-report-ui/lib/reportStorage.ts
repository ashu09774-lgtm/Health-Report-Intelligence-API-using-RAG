// The dashboard and chat read the current report from localStorage. Because
// localStorage is shared across accounts on the same browser, we tag the stored
// report with the id of the user who uploaded it ("reportOwner") and clear it
// whenever a different user (or nobody) is signed in.

import type { UploadResponse } from "@/types/report";

const REPORT_KEY = "healthReport";
const REPORT_ID_KEY = "reportId";
const OWNER_KEY = "reportOwner";

/** Notify the useSyncExternalStore readers (dashboard/chat) to re-read. */
function notify() {
  window.dispatchEvent(new Event("storage"));
}

/** Persist a freshly uploaded report and record who it belongs to. */
export function saveReport(result: UploadResponse, userId: string) {
  localStorage.setItem(REPORT_KEY, JSON.stringify(result));
  localStorage.setItem(REPORT_ID_KEY, result.report_id);
  localStorage.setItem(OWNER_KEY, userId);
  notify();
}

/** Remove the stored report from this browser. */
export function clearReport() {
  localStorage.removeItem(REPORT_KEY);
  localStorage.removeItem(REPORT_ID_KEY);
  localStorage.removeItem(OWNER_KEY);
  notify();
}

/**
 * Drop the stored report if it doesn't belong to the currently signed-in user.
 * Pass `null` when logged out. No-op when there's nothing stored or the owner
 * still matches, so it's safe to call on every auth change.
 */
export function syncReportOwnership(currentUserId: string | null) {
  const hasReport =
    localStorage.getItem(REPORT_KEY) !== null ||
    localStorage.getItem(REPORT_ID_KEY) !== null;

  if (!hasReport) return;

  const owner = localStorage.getItem(OWNER_KEY);
  if (owner !== currentUserId) {
    clearReport();
  }
}
