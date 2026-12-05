// Контекст авторизации (ЛР 6, пункты 3 и 5).
//
// Устроен как ThemeContext и TasksContext: провайдер хранит состояние сессии,
// а любой экран получает его через хук useAuth(). Здесь три сценария:
//   1. при запуске — восстановить сохранённую сессию (токен → проверка /auth/me);
//   2. signIn — войти и сохранить токен;
//   3. signOut — удалить токен и очистить состояние.
// Куда перейти после входа или выхода, решает корневой layout (app/_layout.tsx):
// он смотрит на isAuthenticated, а этот файл про навигацию ничего не знает.
//
// ЛР 7: при входе и выходе очищается кэш TanStack Query, чтобы задачи прошлого
// пользователя не мелькнули у следующего. Выход при 401 от запросов задач делает
// useAuthorizedRequest — он вызывает тот же signOut.
//
// ЛР 8 (функциональная ревизия): при выходе удаляется и черновик формы создания.
// Он лежит в AsyncStorage и до ЛР 8 доставался следующему пользователю на том же
// устройстве — чужие данные в чужой сессии.

import { useQueryClient } from '@tanstack/react-query';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

// signIn as signInRequest — переименование при импорте: имя signIn занято функцией контекста ниже.
import { getCurrentUser, signIn as signInRequest } from '../api/auth';
import { ApiError, getErrorMessage, isUnauthorizedError } from '../api/client';
import { clearDraft } from '../storage/draftStorage';
import { LoginInput, User } from '../types/auth';
import { readToken, removeToken, saveToken } from './authStorage';

// Что получает экран из useAuth().
interface AuthContextValue {
  user: User | null;
  accessToken: string | null; // токен в памяти приложения (на диске — только в SecureStore)
  isLoading: boolean; // идёт восстановление сессии при запуске
  isAuthenticated: boolean;
  // Сохранённую сессию не удалось проверить из-за сети или сервера (НЕ из-за 401).
  // Токен в этом случае не удалён — можно повторить проверку.
  sessionError: string | null;
  signIn: (credentials: LoginInput) => Promise<void>;
  signOut: () => Promise<void>;
  retrySessionRestore: () => void;
  // Доп. задание ЛР 6: повторная проверка сессии через /auth/me; выход только при 401.
  checkSession: () => Promise<User>;
}

// Итог проверки сохранённой сессии. Это union-тип: kind говорит, какой вариант,
// и TypeScript знает, какие поля есть у каждого (token и user — только у 'restored').
type RestoreResult =
  | { kind: 'no-token' } // токена нет — пользователь не входил
  | { kind: 'restored'; token: string; user: User } // сервер подтвердил токен
  | { kind: 'invalid-token' } // сервер ответил 401 — токен недействителен
  | { kind: 'failed'; message: string }; // нет сети или ошибка сервера (500)

// Пункт 3 задания: восстановление сессии. Токен из хранилища → проверка через /auth/me.
// Одна только строка токена ничего не доказывает: срок мог истечь, сервер мог его отклонить.
async function restoreStoredSession(): Promise<RestoreResult> {
  const token = await readToken();
  if (!token) return { kind: 'no-token' };
  try {
    const user = await getCurrentUser(token);
    return { kind: 'restored', token, user };
  } catch (error) {
    if (isUnauthorizedError(error)) {
      await removeToken(); // 401: токен недействителен — удаляем
      await clearDraft(); // ЛР 8: сессия кончилась — черновик тоже не нужен
      return { kind: 'invalid-token' };
    }
    // Нет сети или сервер упал: токен, возможно, ещё рабочий — НЕ удаляем,
    // иначе пользователю пришлось бы заново вводить пароль из-за плохого интернета.
    return { kind: 'failed', message: getErrorMessage(error) };
  }
}

// null по умолчанию: значение появляется только внутри <AuthProvider>.
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // ЛР 7: AuthProvider находится внутри QueryClientProvider, поэтому может очистить кэш.
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  // true с самого начала: пока не проверили сессию, неизвестно, какой экран показывать.
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState<string | null>(null);

  // Применить итог проверки к состоянию. useCallback — функция создаётся один раз
  // и не меняется между рендерами, поэтому её можно указать в зависимостях useEffect.
  const applyRestoreResult = useCallback((result: RestoreResult) => {
    if (result.kind === 'restored') {
      setAccessToken(result.token);
      setUser(result.user);
    }
    setSessionError(result.kind === 'failed' ? result.message : null);
    setIsLoading(false); // только теперь корневой layout выберет группу маршрутов
  }, []);

  // При запуске приложения один раз проверяем сохранённую сессию.
  // isMounted защищает от обновления состояния, если провайдер уже исчез
  // (функция из return — «уборка», React вызывает её при размонтировании).
  useEffect(() => {
    let isMounted = true;
    restoreStoredSession().then((result) => {
      if (isMounted) applyRestoreResult(result);
    });
    return () => {
      isMounted = false;
    };
  }, [applyRestoreResult]);

  // Кнопка «Повторить проверку» на экране входа (когда восстановление упало из-за сети).
  const retrySessionRestore = useCallback(() => {
    setIsLoading(true);
    restoreStoredSession().then(applyRestoreResult);
  }, [applyRestoreResult]);

  // Пункт 2: вход. Ошибки (неверный пароль, нет сети) не ловим здесь —
  // они «пролетают» дальше на экран входа, и он показывает текст.
  const signIn = useCallback(
    async (credentials: LoginInput) => {
      const response = await signInRequest(credentials);
      await saveToken(response.accessToken); // сначала сохранить токен в SecureStore
      queryClient.clear(); // ЛР 7: никаких данных от предыдущей сессии
      setSessionError(null);
      setAccessToken(response.accessToken); // потом обновить состояние —
      setUser(response.user); // isAuthenticated станет true, и layout откроет (app)
    },
    [queryClient], // функция использует queryClient — он в зависимостях
  );

  // Пункт 5: выход.
  const signOut = useCallback(async () => {
    await removeToken(); // 1. удалить токен из SecureStore
    await clearDraft(); // ЛР 8: и черновик формы — следующему пользователю он чужой
    setAccessToken(null); // 2. очистить состояние
    setUser(null);
    queryClient.clear(); // 3. ЛР 7: очистить кэш TanStack Query (задачи пользователя)
    // 4. экран входа откроется сам: корневой layout видит isAuthenticated = false.
  }, [queryClient]);

  // Доп. задание: «Проверить сессию» в настройках.
  const checkSession = useCallback(async (): Promise<User> => {
    // ЛР 8: ApiError, а не Error — getErrorMessage показывает текст только у ApiError.
    if (!accessToken) throw new ApiError(401, 'Нет активной сессии.');
    try {
      const currentUser = await getCurrentUser(accessToken);
      setUser(currentUser); // заодно обновляем данные пользователя
      return currentUser;
    } catch (error) {
      // Выходим ТОЛЬКО при 401. При ошибке сети или 500 сессия остаётся.
      if (isUnauthorizedError(error)) await signOut();
      throw error; // ошибку всё равно отдаём экрану — он покажет текст
    }
  }, [accessToken, signOut]);

  const value: AuthContextValue = {
    user,
    accessToken,
    isLoading,
    // Вошёл — только если есть и токен, и подтверждённый сервером пользователь.
    // Boolean(...) превращает значение в true/false.
    isAuthenticated: Boolean(accessToken && user),
    sessionError,
    signIn,
    signOut,
    retrySessionRestore,
    checkSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Хук для экранов: const { user, signOut } = useAuth();
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth() должен вызываться внутри <AuthProvider>');
  }
  return context;
}
