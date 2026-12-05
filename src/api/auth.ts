import { LoginInput, LoginResponse, User } from '../types/auth';
import { ApiError, apiFetch, authorizedFetch, getStatusMessage } from './client';

function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) return false;
  const user = value as Record<string, unknown>;
  return typeof user.id === 'string' && typeof user.login === 'string' && typeof user.name === 'string';
}

function isLoginResponse(value: unknown): value is LoginResponse {
  if (typeof value !== 'object' || value === null) return false;
  const body = value as Record<string, unknown>;
  return typeof body.accessToken === 'string' && typeof body.expiresIn === 'number' && isUser(body.user);
}

export async function signIn(credentials: LoginInput): Promise<LoginResponse> {
  const response = await apiFetch('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const message = response.status === 401 ? 'Неверный логин или пароль.' : getStatusMessage(response.status);
    throw new ApiError(response.status, message);
  }

  const body: unknown = await response.json();
  if (!isLoginResponse(body)) {
    throw new ApiError(response.status, 'Сервер вернул неожиданный ответ.');
  }
  return body;
}

export async function getCurrentUser(token: string): Promise<User> {
  const response = await authorizedFetch('/auth/me', token);
  if (!response.ok) {
    throw new ApiError(response.status, getStatusMessage(response.status));
  }
  const body: unknown = await response.json();
  const user = typeof body === 'object' && body !== null ? (body as Record<string, unknown>).user : null;
  if (!isUser(user)) {
    throw new ApiError(response.status, 'Сервер вернул неожиданный ответ.');
  }
  return user;
}
