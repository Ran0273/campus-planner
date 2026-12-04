import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useTheme } from '../context/ThemeContext';
import { TaskFormValues, TaskPriority } from '../types/task';

interface TaskFormProps {
  initialValues?: TaskFormValues;
  submitLabel: string;
  onSubmit: (values: TaskFormValues) => void;
  onValuesChange?: (values: TaskFormValues) => void;
}

interface FormErrors {
  title?: string;
  subject?: string;
}

const EMPTY_VALUES: TaskFormValues = { title: '', subject: '', priority: 'medium' };

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Низкий' },
  { value: 'medium', label: 'Средний' },
  { value: 'high', label: 'Высокий' },
];

export default function TaskForm({
  initialValues = EMPTY_VALUES,
  submitLabel,
  onSubmit,
  onValuesChange,
}: TaskFormProps) {
  const { colors } = useTheme();
  const [values, setValues] = useState<TaskFormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});

  function changeField<K extends keyof TaskFormValues>(field: K, value: TaskFormValues[K]) {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    onValuesChange?.(nextValues);
    if (field === 'title' || field === 'subject') {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleSubmit() {
    const title = values.title.trim();
    const subject = values.subject.trim();

    const nextErrors: FormErrors = {};
    if (!title) nextErrors.title = 'Введите название задачи';
    if (!subject) nextErrors.subject = 'Введите предмет';

    if (nextErrors.title || nextErrors.subject) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({ title, subject, priority: values.priority });
  }

  const inputStyle = [
    styles.input,
    { color: colors.text, backgroundColor: colors.inputBackground, borderColor: colors.border },
  ];

  return (
    <View style={[styles.form, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.label, { color: colors.text }]}>Название</Text>
      <TextInput
        value={values.title}
        onChangeText={(text) => changeField('title', text)}
        placeholder="Например, подготовить отчёт"
        placeholderTextColor={colors.textSecondary}
        style={[inputStyle, errors.title && { borderColor: colors.danger }]}
        maxLength={120}
      />
      {errors.title && <Text style={[styles.errorText, { color: colors.danger }]}>{errors.title}</Text>}

      <Text style={[styles.label, { color: colors.text }]}>Предмет</Text>
      <TextInput
        value={values.subject}
        onChangeText={(text) => changeField('subject', text)}
        placeholder="Например, мобильная разработка"
        placeholderTextColor={colors.textSecondary}
        style={[inputStyle, errors.subject && { borderColor: colors.danger }]}
        maxLength={80}
      />
      {errors.subject && (
        <Text style={[styles.errorText, { color: colors.danger }]}>{errors.subject}</Text>
      )}

      <Text style={[styles.label, { color: colors.text }]}>Приоритет</Text>
      <View style={styles.priorityRow}>
        {PRIORITY_OPTIONS.map((option) => {
          const isSelected = option.value === values.priority;
          return (
            <Pressable
              key={option.value}
              onPress={() => changeField('priority', option.value)}
              style={[
                styles.priorityChip,
                { borderColor: colors.border },
                isSelected && { backgroundColor: colors.primary, borderColor: colors.primary },
              ]}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
            >
              <Text
                style={[
                  styles.priorityText,
                  { color: isSelected ? colors.onPrimary : colors.text },
                  isSelected && styles.priorityTextSelected,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={handleSubmit}
        style={[styles.submitButton, { backgroundColor: colors.primary }]}
        accessibilityRole="button"
      >
        <Text style={[styles.submitText, { color: colors.onPrimary }]}>{submitLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  errorText: {
    fontSize: 13,
    marginTop: 4,
  },
  priorityRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  priorityChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  priorityText: {
    fontSize: 14,
  },
  priorityTextSelected: {
    fontWeight: '600',
  },
  submitButton: {
    marginTop: 16,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  submitText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
