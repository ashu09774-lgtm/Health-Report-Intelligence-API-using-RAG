// Shared types describing the backend responses.
// These mirror the shape returned by the FastAPI backend (do not change).

/** A parameter's status as classified by the AI extractor. */
export type ParameterStatus = "normal" | "high" | "low" | "warning" | "unknown";

/** Where a parameter's reference range came from. */
export type RangeSource = "report" | "estimated" | "none";

/** A single lab/health parameter row. */
export interface HealthParameter {
  parameter: string;
  value: string | number | null;
  unit?: string | null;
  reference_range?: string | null;
  status: ParameterStatus | string;
  /** false for non-diagnostic instrument readings (HPLC peaks, retention times). */
  is_clinical?: boolean;
  /** "report" = printed on the report, "estimated" = typical range filled by AI. */
  range_source?: RangeSource | string;
}

/** Patient details extracted from the report header. */
export interface PatientInfo {
  name?: string | null;
  age?: string | number | null;
  gender?: string | null;
  report_date?: string | null;
}

/**
 * The nested AI analysis object.
 * In the upload response this lives under `response.parameters`.
 */
export interface ReportAnalysis {
  patient_info?: PatientInfo;
  parameters?: HealthParameter[];
  abnormal_parameters?: HealthParameter[];
  ai_summary?: string;
  recommendations?: string[];
  // Present only when the AI failed to return valid JSON.
  error?: string;
  raw_response?: string;
}

/** Full response from `POST /upload-report`. */
export interface UploadResponse {
  status: string;
  message: string;
  report_id: string;
  history_id?: string;
  filename: string;
  total_chunks?: number;
  extracted_parameters_count?: number;
  characters_extracted?: number;
  /** Findings such as "Hemoglobin is higher than normal". */
  health_summary: string[];
  /** The nested AI analysis object. */
  parameters: ReportAnalysis;
}

/** A source chunk returned alongside a chat answer. */
export interface ChatSource {
  chunk_id: string;
  text: string;
}

/** Response from `POST /ask-report`. */
export interface AskResponse {
  answer: string;
  sources: ChatSource[];
  disclaimer: string;
}

/** A single message in the chat UI. */
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
