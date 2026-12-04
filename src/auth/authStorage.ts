// Безопасное хранение токена (ЛР 6, пункт 2).
//
// SecureStore — зашифрованное хранилище системы: Keychain на iOS, Keystore на Android.
// В отличие от AsyncStorage (обычный файл), другое приложение или резервная копия
// не прочитают оттуда токен в открытом виде. Поэтому токен — только здесь.

import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Единый ключ токена. В ключе SecureStore допустимы только буквы, цифры, «.», «-» и «_».
// Вариант из методички '@campus-planner/access-token' не подходит: «@» и «/» запрещены,
// и SecureStore бросил бы ошибку.
const TOKEN_KEY = 'campus-planner.access-token';

// В браузере SecureStore нет. Только для веб-версии используем sessionStorage — он
// живёт до закрытия вкладки. На телефоне этот путь не выполняется.
// AsyncStorage для токена не используется нигде (требование задания).
const isWeb = Platform.OS === 'web';

export async function saveToken(token: string): Promise<void> {
  if (isWeb) {
    // ?. — если sessionStorage нет, просто ничего не делаем.
    globalThis.sessionStorage?.setItem(TOKEN_KEY, token);
    return;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

// null — токена нет (не входили или вышли).
export async function readToken(): Promise<string | null> {
  if (isWeb) {
    return globalThis.sessionStorage?.getItem(TOKEN_KEY) ?? null;
  }
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function removeToken(): Promise<void> {
  if (isWeb) {
    globalThis.sessionStorage?.removeItem(TOKEN_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
