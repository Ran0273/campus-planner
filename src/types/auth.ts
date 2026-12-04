// Типы данных авторизации (ЛР 6) — точно по контракту учебного API (API.md, раздел 3).
// Отдельный модуль, как и типы задач: их используют и запросы, и контекст, и экраны.

// Пользователь, как его возвращает сервер.
export interface User {
  id: string;
  login: string;
  name: string;
}

// Тело запроса POST /auth/login.
export interface LoginInput {
  login: string;
  password: string;
}

// Ответ POST /auth/login.
export interface LoginResponse {
  accessToken: string;
  expiresIn: number; // срок жизни токена в секундах: 43200 = 12 часов
  user: User;
}

// Ответ GET /auth/me: пользователь лежит в поле user, а не в корне.
export interface UserResponse {
  user: User;
}

// Ошибки сервера приходят в виде { "error": "текст" }.
export interface ApiErrorResponse {
  error: string;
}
