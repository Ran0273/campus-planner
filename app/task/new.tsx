// Экран создания задачи — маршрут /task/new.
//
// Использует общую форму TaskForm (та же, что на экране редактирования)
// и хук черновика useTaskDraft (дополнительное задание).

import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import TaskForm from '../../src/components/TaskForm';
import { useTasksContext } from '../../src/context/TasksContext';
import { useTheme } from '../../src/context/ThemeContext';
import { useTaskDraft } from '../../src/hooks/useTaskDraft';
import { TaskFormValues } from '../../src/types/task';

export default function NewTaskScreen() {
  const { addTask } = useTasksContext();
  const { colors } = useTheme();
  const { foundDraft, handleValuesChange, restoreDraft, discardDraft, removeDraft } = useTaskDraft();

  // Как подставить черновик в уже открытую форму? Форма читает initialValues
  // только при своём появлении. Поэтому при восстановлении мы меняем key формы:
  // для React другой key — это другой компонент, он удаляет старую форму и
  // создаёт новую, которая прочитает новые initialValues.
  const [formKey, setFormKey] = useState(0);
  const [initialValues, setInitialValues] = useState<TaskFormValues | undefined>(undefined);

  function handleRestore() {
    const draft = restoreDraft();
    if (draft) {
      setInitialValues(draft);
      setFormKey((key) => key + 1);
    }
  }

  // Форма прошла проверку и отдала значения.
  function handleSubmit(values: TaskFormValues) {
    addTask(values); // добавить задачу в контекст
    removeDraft(); // черновик больше не нужен
    // Требование ЛР 2: вернуться на предыдущий экран, сохранив историю.
    // router.back() снимает этот экран со стека — пользователь снова на списке.
    // router.replace('/') заменил бы экран, и история переходов была бы нарушена.
    router.back();
  }

  return (
    // ScrollView — форма не помещается на маленьком экране с клавиатурой.
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      {/* Плашка «Найден черновик» видна, пока пользователь не выбрал, что с ним делать. */}
      {foundDraft && (
        <View style={[styles.draftBanner, { backgroundColor: colors.card, borderColor: colors.primary }]}>
          <Text style={[styles.draftTitle, { color: colors.text }]}>Найден черновик</Text>
          <Text style={[styles.draftText, { color: colors.textSecondary }]} numberOfLines={2}>
            {/* || — «если слева пустая строка, взять правое значение». */}
            {foundDraft.title || 'Без названия'} · {foundDraft.subject || 'без предмета'}
          </Text>
          <View style={styles.draftActions}>
            <Pressable
              onPress={handleRestore}
              style={[styles.draftButton, { backgroundColor: colors.primary }]}
              accessibilityRole="button"
            >
              <Text style={[styles.draftButtonText, { color: colors.onPrimary }]}>Восстановить</Text>
            </Pressable>
            <Pressable
              onPress={discardDraft}
              style={[styles.draftButton, { borderColor: colors.border, borderWidth: 1 }]}
              accessibilityRole="button"
            >
              <Text style={[styles.draftButtonText, { color: colors.text }]}>Удалить черновик</Text>
            </Pressable>
          </View>
        </View>
      )}

      <TaskForm
        key={formKey}
        initialValues={initialValues}
        submitLabel="Создать"
        onSubmit={handleSubmit}
        onValuesChange={handleValuesChange} // каждое изменение поля → сохранение черновика
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 16,
  },
  draftBanner: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    gap: 4,
  },
  draftTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  draftText: {
    fontSize: 14,
  },
  draftActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  draftButton: {
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  draftButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
