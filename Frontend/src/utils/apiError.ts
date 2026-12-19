import axios from 'axios';
import type { BackendErrorResponse, FieldErrors } from '../components/types/api.types';

export class ApiError extends Error {
  public readonly status: number;
  public readonly code?: string;
  public readonly fieldErrors: FieldErrors;
  public readonly path?: string;
  public readonly timestamp?: string;
  public readonly isNetworkError: boolean;

  constructor(params: {
    message: string;
    status: number;
    code?: string;
    fieldErrors?: FieldErrors;
    path?: string;
    timestamp?: string;
    isNetworkError?: boolean;
  }) {
    super(params.message);
    this.name = 'ApiError';
    this.status = params.status;
    this.code = params.code;
    this.fieldErrors = params.fieldErrors ?? {};
    this.path = params.path;
    this.timestamp = params.timestamp;
    this.isNetworkError = params.isNetworkError ?? false;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }

  get isForbidden(): boolean {
    return this.status === 403;
  }

  get hasFieldErrors(): boolean {
    return Object.keys(this.fieldErrors).length > 0;
  }
}

function extractFieldErrors(
  raw?: Record<string, string | string[]>
): FieldErrors {
  if (!raw || typeof raw !== 'object') return {};

  const normalized: FieldErrors = {};
  for (const [field, value] of Object.entries(raw)) {
    if (Array.isArray(value)) {
      if (value[0]) normalized[field] = value[0];
    } else if (typeof value === 'string') {
      normalized[field] = value;
    }
  }
  return normalized;
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (axios.isAxiosError<BackendErrorResponse>(error)) {
    // Request never reached the server (backend down, CORS failure, offline)
    if (!error.response) {
      return new ApiError({
        message: 'Unable to reach the server. Check your connection or backend status.',
        status: 0,
        code: 'NETWORK_ERROR',
        isNetworkError: true,
      });
    }

    const { status, data } = error.response;
    const rawFields = data?.fieldErrors ?? data?.errors;

    return new ApiError({
      message: data?.message || data?.error || `Request failed with status ${status}`,
      status,
      code: data?.code ?? data?.error,
      fieldErrors: extractFieldErrors(rawFields),
      path: data?.path,
      timestamp: data?.timestamp,
    });
  }

  if (error instanceof Error) {
    return new ApiError({
      message: error.message,
      status: 0,
    });
  }

  return new ApiError({
    message: 'An unexpected error occurred.',
    status: 0,
  });
}