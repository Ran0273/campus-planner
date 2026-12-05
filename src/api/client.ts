// Общий HTTP-клиент учебного API (ЛР 6).
//
// Здесь собираются адрес и заголовки и разбираются ошибки. Модули запросов
// (сейчас api/auth.ts, в ЛР 7 — задачи) пользуются этими функциями, а экраны
// вообще не знают про fetch.

// Адрес сервера берётся из файла .env (переменная EXPO_PUBLIC_API_URL).
// Переменные с префиксом EXPO_PUBLIC_ Expo встраивает в приложение при сборке,
// поэтому туда можно класть только то, что не секрет: адрес — можно, пароль и токен — нельзя.
// replace(/\/+$/, '') убирает «/» в конце адреса, чтобы не получилось «...dev//auth/login».
const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

// Ошибка запроса со статусом HTTP. extends Error — это обычная ошибка JavaScript
// (её можно бросить через throw и поймать в catch) плюс поле status.
// status = 0 — ответа нет вообще (нет сети, сервер недоступен).
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message); // message — текст, который увидит пользователь
    this.name = 'ApiError';
    this.status = status;
  }
}

// 401 — сессия недействительна (а при входе — неверный логин или пароль).
// instanceof проверяет, что ошибка именно наша ApiError, а не любая другая.
export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

// Текст ошибки для интерфейса. В catch приходит unknown — что угодно, поэтому проверяем.
// ЛР 8: показываем текст только нашей ApiError — его мы пишем сами и он понятен человеку.
// У любой другой ошибки (например, SyntaxError при разборе JSON) текст технический
// и по-английски: вместо него — общая фраза.
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.message) return error.message;
  return 'Что-то пошло не так. Попробуйте ещё раз.';
}

// ЛР 8 (пункт 3, «пользовательские тексты не содержат технических сообщений сервера»).
// До ЛР 8 здесь была функция readErrorMessage: она показывала пользователю поле error
// из ответа как есть. А там тексты для разработчика: «Поле title должно быть строкой.»,
// «Некорректный токен.», «Параметр q должен занимать не более 48 байт в UTF-8.».
// Теперь текст выбирается только по HTTP-статусу. API.md советует то же самое:
// «логику клиента стройте по HTTP-статусу; error содержит пояснение».
const STATUS_MESSAGES: Record<number, string> = {
  400: 'Сервер не принял данные. Проверьте введённые значения.',
  401: 'Сессия завершена. Войдите снова.',
  404: 'Запись не найдена. Возможно, её уже удалили.',
  500: 'Сервер временно не отвечает. Попробуйте позже.',
};

// Понятный текст по статусу ответа; для редких статусов — общая фраза.
export function getStatusMessage(status: number): string {
  return STATUS_MESSAGES[status] ?? 'Не удалось выполнить запрос. Попробуйте позже.';
}

// Базовый запрос: адрес сервера + путь, обработка отсутствия сети.
// Важно: fetch НЕ бросает исключение на ответы 400–500 — это обычный ответ, который
// надо проверить через response.ok. Исключение бывает, только когда ответа нет вовсе.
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

// Доп. задание ЛР 6: общий помощник для защищённых запросов.
// Добавляет заголовок Authorization: Bearer <token> и возвращает ответ целиком —
// вызывающий код сам смотрит на response.status (401 или нет) и решает, что делать.
// Сам он из сессии не выходит: выход — решение AuthContext и только при 401.
export async function authorizedFetch(path: string, token: string, init: RequestInit = {}): Promise<Response> {
  // new Headers(...) сохраняет заголовки, которые уже передал вызывающий код.
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`); // «Bearer» и пробел — точный формат из API.md
  return apiFetch(path, { ...init, headers });
}

// ---------------------------------------------------------------------------
// ЛР 7, пункт 1: помощник для защищённых запросов с JSON.

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

interface RequestOptions {
  method?: HttpMethod; // ? — по умолчанию GET
  body?: unknown; // объект, который уйдёт на сервер как JSON
}

// Общая часть: токен → заголовок Authorization (через authorizedFetch),
// тело → JSON, проверка response.ok. При ошибке — ApiError с HTTP-статусом.
// Выход из сессии здесь НЕ делается: это решает тот, кто вызвал (только при 401).
async function sendAuthorized(path: string, token: string, options: RequestOptions): Promise<Response> {
  const hasBody = options.body !== undefined;
  const response = await authorizedFetch(path, token, {
    method: options.method ?? 'GET',
    // Content-Type нужен только запросам с телом (POST, PATCH) — требование API.
    headers: hasBody ? { 'Content-Type': 'application/json' } : undefined,
    body: hasBody ? JSON.stringify(options.body) : undefined,
  });
  if (!response.ok) {
    throw new ApiError(response.status, getStatusMessage(response.status));
  }
  return response;
}

// Запрос, в ответе которого JSON (код 200). <T> — generic, «тип-параметр»:
// вызывающий код говорит, какой ответ ждёт: apiRequest<TaskListResponse>(...).
export async function apiRequest<T>(path: string, token: string, options: RequestOptions = {}): Promise<T> {
  const response = await sendAuthorized(path, token, options);
  // as T — доверяем контракту API.md: форму ответа здесь не перепроверяем.
  return (await response.json()) as T;
}

// Запрос без тела в ответе (DELETE → 204 No Content). response.json() тут вызывать
// нельзя: тела нет, и разбор JSON упал бы с ошибкой.
export async function apiRequestNoContent(path: string, token: string, options: RequestOptions = {}): Promise<void> {
  await sendAuthorized(path, token, options);
}
