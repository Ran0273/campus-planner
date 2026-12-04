import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Task, TaskPriority } from '../types/task';

export type TaskFormValues = Omit<Task, 'id' | 'isCompleted'>;

interface TaskFormProps {
  onSubmit: (values: TaskFormValues) => void;
}

interface FormErrors {
  title?: string;
  subject?: string;
}

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Низкий' },
  { value: 'medium', label: 'Средний' },
  { value: 'high', label: 'Высокий' },
];

export default function TaskForm({ onSubmit }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [errors, setErrors] = useState<FormErrors>({});

  function handleSubmit() {
    const trimmedTitle = title.trim();
    const trimmedSubject = subject.trim();

    const nextErrors: FormErrors = {};
    if (!trimmedTitle) nextErrors.title = 'Введите название задачи';
    if (!trimmedSubject) nextErrors.subject = 'Введите предмет';

    if (nextErrors.title || nextErrors.subject) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({ title: trimmedTitle, subject: trimmedSubject, priority });

    setTitle('');
    setSubject('');
    setPriority('medium');
    setErrors({});
  }

  return (
    <View style={styles.form}>
      <Text style={styles.label}>Название</Text>
      <TextInput
        value={title}
        onChangeText={(text) => {
          setTitle(text);
          if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
        }}
        placeholder="Например, подготовить отчёт"
        placeholderTextColor="#9AA1AE"
        style={[styles.input, errors.title && styles.inputError]}
        maxLength={120}
      />
      {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}

      <Text style={styles.label}>Предмет</Text>
      <TextInput
        value={subject}
        onChangeText={(text) => {
          setSubject(text);
          if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
        }}
        placeholder="Например, мобильная разработка"
        placeholderTextColor="#9AA1AE"
        style={[styles.input, errors.subject && styles.inputError]}
        maxLength={80}
      />
      {errors.subject && <Text style={styles.errorText}>{errors.subject}</Text>}

      <Text style={styles.label}>Приоритет</Text>
      <View style={styles.priorityRow}>
        {PRIORITY_OPTIONS.map((option) => {
          const isSelected = option.value === priority;
          return (
            <Pressable
              key={option.value}
              onPress={() => setPriority(option.value)}
              style={[styles.priorityChip, isSelected && styles.priorityChipSelected]}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
            >
              <Text style={[styles.priorityText, isSelected && styles.priorityTextSelected]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable onPress={handleSubmit} style={styles.submitButton} accessibilityRole="button">
        <Text style={styles.submitText}>Добавить</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E3E6EC',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1B1F29',
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D3D8E0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1B1F29',
    backgroundColor: '#F8F9FB',
  },
  inputError: {
    borderColor: '#D64545',
  },
  errorText: {
    color: '#D64545',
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
    borderColor: '#D3D8E0',
  },
  priorityChipSelected: {
    backgroundColor: '#4F6BED',
    borderColor: '#4F6BED',
  },
  priorityText: {
    fontSize: 14,
    color: '#1B1F29',
  },
  priorityTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  submitButton: {
    marginTop: 16,
    backgroundColor: '#4F6BED',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
