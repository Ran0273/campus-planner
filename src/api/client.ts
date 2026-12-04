const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'Что-то пошло не так. Попробуйте ещё раз.';
}

const STATUS_MESSAGES: Record<number, string> = {
  400: 'Сервер не принял данные. Проверьте введённые значения.',
  401: 'Требуется авторизация.',
  404: 'Запись не найдена.',
  500: 'Внутренняя ошибка сервера. Попробуйте позже.',
};

export async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string') {
      return body.error;
    }
  } catch {
  }
  return STATUS_MESSAGES[response.status] ?? `Ошибка сервера (код ${response.status}).`;
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  if (!API_URL) {
    throw new ApiError(0, 'Не задан адрес сервера: создайте файл .env по образцу .env.example.');
  }
  try {
    return await fetch(`${API_URL}${path}`, init);
  } catch {
    throw new ApiError(0, 'Нет соединения с сервером. Проверьте интернет и попробуйте ещё раз.');
  }
}

export async function authorizedFetch(path: string, token: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  return apiFetch(path, { ...init, headers });
}

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
}

async function sendAuthorized(path: string, token: string, options: RequestOptions): Promise<Response> {
  const hasBody = options.body !== undefined;
  const response = await authorizedFetch(path, token, {
    method: options.method ?? 'GET',
    headers: hasBody ? { 'Content-Type': 'application/json' } : undefined,
    body: hasBody ? JSON.stringify(options.body) : undefined,
  });
  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }
  return response;
}

export async function apiRequest<T>(path: string, token: string, options: RequestOptions = {}): Promise<T> {
  const response = await sendAuthorized(path, token, options);
  return (await response.json()) as T;
}

export async function apiRequestNoContent(path: string, token: string, options: RequestOptions = {}): Promise<void> {
  await sendAuthorized(path, token, options);
}
