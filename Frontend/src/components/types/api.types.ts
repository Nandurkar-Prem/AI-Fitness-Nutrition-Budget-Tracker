export type FieldErrors = Record<string, string>;

/**
 * Mirrors Spring Boot's GlobalExceptionHandler ErrorResponse.
 * Adjust property names if your ErrorResponse.java uses different keys.
 */
export interface BackendErrorResponse {
  timestamp?: string;
  status?: number;
  error?: string;
  code?: string;
  message?: string;
  path?: string;
  /** Supports either Map<String, String> or Map<String, List<String>> from @Valid errors */
  fieldErrors?: Record<string, string | string[]>;
  errors?: Record<string, string | string[]>;
}