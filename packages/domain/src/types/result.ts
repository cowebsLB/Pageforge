export type AppErrorCode =
  | 'UNKNOWN_ERROR'
  | 'INVALID_PROJECT'
  | 'PROJECT_NOT_FOUND'
  | 'FILE_SYSTEM_ERROR'
  | 'EXPORT_ERROR'
  | 'RECOVERY_AVAILABLE';

export type AppError = {
  code: AppErrorCode;
  message: string;
};

export type AppResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: AppError };

export function ok<T>(data: T): AppResult<T> {
  return { ok: true, data };
}

export function err<T>(code: AppErrorCode, message: string): AppResult<T> {
  return { ok: false, error: { code, message } };
}
