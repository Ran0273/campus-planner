// Форма задачи — ОДНА для создания и редактирования (требование ЛР 2: форма
// не дублируется).
//
// Режим определяется тем, что передал экран:
// - создание (app/task/new.tsx): без initialValues, кнопка «Создать»;
// - редактирование (app/task/edit/[id].tsx): initialValues из задачи, кнопка «Сохранить».
// Сама форма не знает, создаёт она задачу или сохраняет: она только проверяет
// поля и отдаёт значения через onSubmit. Что с ними делать — решает экран.
//
// Что изменилось с ЛР 1:
// - три отдельных useState (title, subject, priority) объединены в один объект values;
// - форма больше не очищает себя: после отправки экран просто закрывается;
// - цвета берутся из темы.

import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useTheme } from '../context/ThemeContext';
import { TaskFormValues, TaskPriority } from '../types/task';

interface TaskFormProps {
  // ? — необязательный prop. Не передали — форма пустая (режим создания).
  initialValues?: TaskFormValues;
  submitLabel: string; // текст кнопки: «Создать» или «Сохранить»
  onSubmit: (values: TaskFormValues) => void;
  // Сообщает экрану о каждом изменении полей (нужно для черновика).
  onValuesChange?: (values: TaskFormValues) => void;
}

interface FormErrors {
  title?: string;
  subject?: string;
}

// Значения пустой формы. Используются, если initialValues не передали.
const EMPTY_VALUES: TaskFormValues = { title: '', subject: '', priority: 'medium' };

const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Низкий' },
  { value: 'medium', label: 'Средний' },
  { value: 'high', label: 'Высокий' },
];

export default function TaskForm({
  initialValues = EMPTY_VALUES, // значение по умолчанию для необязательного prop
  submitLabel,
  onSubmit,
  onValuesChange,
}: TaskFormProps) {
  const { colors } = useTheme();
  // Все поля формы — один объект. initialValues используется только при первом
  // появлении формы: дальше состояние живёт своей жизнью. Поэтому, чтобы
  // подставить черновик, экран создания пересоздаёт форму через key (см. new.tsx).
  const [values, setValues] = useState<TaskFormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});

  // Обновляет одно поле и сообщает экрану о новых значениях.
  //
  // <K extends keyof TaskFormValues> — дженерик (обобщённый тип):
  //   keyof TaskFormValues = 'title' | 'subject' | 'priority';
  //   TaskFormValues[K] — тип именно этого поля.
  // Поэтому changeField('priority', 'urgent') не скомпилируется, а
  // changeField('title', 'текст') — да. Одна функция для всех полей, но с проверкой типов.
  function changeField<K extends keyof TaskFormValues>(field: K, value: TaskFormValues[K]) {
    // [field]: value — вычисляемое имя свойства: имя поля берётся из переменной.
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    // ?. — «вызвать, если функция передана». Экран редактирования её не передаёт.
    onValuesChange?.(nextValues);
    if (field === 'title' || field === 'subject') {
      setErrors((prev) => ({ ...prev, [field]: undefined })); // убираем ошибку под полем
    }
  }

  // Проверка та же, что в ЛР 1: trim() и пустые поля не пропускаем.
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

  // Общий стиль обоих полей: постоянная часть + цвета темы.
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
        // Ошибка — красная рамка поверх обычной.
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
