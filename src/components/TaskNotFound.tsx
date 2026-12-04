// Заглушка «Задача не найдена» (требование ЛР 2: несуществующая запись
// обрабатывается без ошибки приложения).
//
// Когда это бывает: задачу удалили, а экран деталей ещё открыт; или экран
// открыли по ссылке с несуществующим id, например campus-planner://task/999.
// Используется на экране деталей и на экране редактирования.

import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../context/ThemeContext';

export default function TaskNotFound() {
  const { colors } = useTheme();

  function goToList() {
    // Если есть история переходов — просто назад.
    // Если экран открыли по прямой ссылке, истории нет, и back() некуда вести —
    // тогда replace('/') заменяет текущий экран главным.
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.text }]}>Задача не найдена</Text>
      <Text style={[styles.text, { color: colors.textSecondary }]}>
        Возможно, она была удалена или ссылка неверна.
      </Text>
      <Pressable
        onPress={goToList}
        style={[styles.button, { backgroundColor: colors.primary }]}
        accessibilityRole="button"
      >
        <Text style={[styles.buttonText, { color: colors.onPrimary }]}>К списку задач</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center', // по центру по горизонтали
    justifyContent: 'center', // и по вертикали
    padding: 24,
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  text: {
    fontSize: 15,
    textAlign: 'center',
  },
  button: {
    marginTop: 12,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
