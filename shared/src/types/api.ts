export interface ApiMeta {
  timestamp: string;
  [key: string]: unknown;
}

export interface ApiErrorDetail {
  code: string;
  message: string;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  error: null;
  meta: ApiMeta;
}

export interface ApiError {
  success: false;
  data: null;
  error: ApiErrorDetail;
  meta: ApiMeta;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
