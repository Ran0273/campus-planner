// Диалог подтверждения (ЛР 5): «Удалить задачу?» → «Отмена» / «Удалить».
//
// Alert.alert в React Native не ждёт ответа: он показывает окно и сразу возвращает
// управление, а ответ приходит в onPress кнопок. Оборачиваем его в Promise, чтобы
// вызывающий код мог написать:
//   const confirmed = await confirmAction({ ... });
//   if (!confirmed) return;
//
// В браузере Alert.alert из React Native ничего не показывает, поэтому для веб-версии
// используется стандартное окно браузера window.confirm. На телефоне — системный Alert.

import { Alert, Platform } from 'react-native';

interface ConfirmOptions {
  title: string;
  message: string;
  confirmText: string;
  cancelText?: string;
  destructive?: boolean; // красная кнопка подтверждения (на iOS)
}

export function confirmAction({
  title,
  message,
  confirmText,
  cancelText = 'Отмена',
  destructive = false,
}: ConfirmOptions): Promise<boolean> {
  // Platform.OS — на чём запущено приложение: 'ios', 'android' или 'web'.
  if (Platform.OS === 'web') {
    // globalThis.confirm — тот же window.confirm; true — «ОК», false — «Отмена».
    return Promise.resolve(globalThis.confirm(`${title}\n\n${message}`));
  }

  // new Promise((resolve) => ...) — обещание, которое выполнится, когда вызовут resolve.
  // Каждая кнопка Alert вызывает resolve со своим ответом.
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: cancelText, style: 'cancel', onPress: () => resolve(false) },
        { text: confirmText, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
      ],
      // Android: диалог можно закрыть тапом мимо или кнопкой «Назад» — считаем это отменой.
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
