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

  const [formKey, setFormKey] = useState(0);
  const [initialValues, setInitialValues] = useState<TaskFormValues | undefined>(undefined);

  function handleRestore() {
    const draft = restoreDraft();
    if (draft) {
      setInitialValues(draft);
      setFormKey((key) => key + 1);
    }
  }

  function handleSubmit(values: TaskFormValues) {
    addTask(values);
    removeDraft();
    router.back();
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      {foundDraft && (
        <View style={[styles.draftBanner, { backgroundColor: colors.card, borderColor: colors.primary }]}>
          <Text style={[styles.draftTitle, { color: colors.text }]}>Найден черновик</Text>
          <Text style={[styles.draftText, { color: colors.textSecondary }]} numberOfLines={2}>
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
        onValuesChange={handleValuesChange}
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
