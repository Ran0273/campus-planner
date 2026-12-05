// Запросы авторизации (ЛР 6, пункт 1): signIn — POST /auth/login, getCurrentUser — GET /auth/me.
//
// Пароль и токен нигде не выводятся в консоль (console.log) — требование задания.

import { LoginInput, LoginResponse, User } from '../types/auth';
import { ApiError, apiFetch, authorizedFetch, getStatusMessage } from './client';

// Проверка формы ответа. Данные с сервера — «чужие»: response.json() возвращает
// что угодно, и тип LoginResponse этого не гарантирует. Функция `value is User` —
// type guard: если она вернула true, TypeScript дальше считает value типом User.
function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) return false;
  // Record<string, unknown> — «объект с любыми полями неизвестного типа»: поля можно читать.
  const user = value as Record<string, unknown>;
  return typeof user.id === 'string' && typeof user.login === 'string' && typeof user.name === 'string';
}

function isLoginResponse(value: unknown): value is LoginResponse {
  if (typeof value !== 'object' || value === null) return false;
  const body = value as Record<string, unknown>;
  return typeof body.accessToken === 'string' && typeof body.expiresIn === 'number' && isUser(body.user);
}

// POST /auth/login. Возвращает токен и пользователя или бросает ApiError с понятным текстом.
export async function signIn(credentials: LoginInput): Promise<LoginResponse> {
  const response = await apiFetch('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }, // тело — JSON (требование API)
    body: JSON.stringify(credentials),
  });

  // response.ok — true для статусов 200–299. Иначе формируем понятную ошибку.
  if (!response.ok) {
    // 401 при входе — неверные логин или пароль, а не «истёкшая сессия».
    // ЛР 8: остальные ошибки — понятным текстом по статусу (getStatusMessage).
    const message = response.status === 401 ? 'Неверный логин или пароль.' : getStatusMessage(response.status);
    throw new ApiError(response.status, message);
  }

  const body: unknown = await response.json();
  if (!isLoginResponse(body)) {
    throw new ApiError(response.status, 'Сервер вернул неожиданный ответ.');
  }
  return body;
}

// GET /auth/me с Bearer-токеном. Возвращает пользователя; 401 — токен недействителен.
export async function getCurrentUser(token: string): Promise<User> {
  const response = await authorizedFetch('/auth/me', token);
  if (!response.ok) {
    throw new ApiError(response.status, getStatusMessage(response.status));
  }
  const body: unknown = await response.json();
  // Пользователь лежит в поле user (UserResponse), а не в корне ответа.
  const user = typeof body === 'object' && body !== null ? (body as Record<string, unknown>).user : null;
  if (!isUser(user)) {
    throw new ApiError(response.status, 'Сервер вернул неожиданный ответ.');
  }
  return user;
}
