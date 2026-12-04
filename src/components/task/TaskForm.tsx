// Одна форма для создания и редактирования (как в ЛР 2). Режим задаёт экран:
// начальные значения, подпись кнопки и обработчик сохранения.
//
// Что изменилось с ЛР 2:
// - проверка полей вынесена в чистую функцию validateTaskForm (utils/task.ts);
// - форма отдаёт наружу CreateTaskInput (готовые данные задачи), а не сырые
//   значения полей: обрезку пробелов и «пустой срок → undefined» делает
//   formValuesToInput;
// - новое поле «Срок» и кнопки быстрого выбора срока;
// - вместо TextInput/Pressable со стилями — AppInput, ChipGroup, AppButton, Card.
//   Форма стала короче в полтора раза, и в ней не осталось ни одного цвета.

import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { PRIORITY_OPTIONS } from '../../constants/task';
import { spacing } from '../../theme/spacing';
import { CreateTaskInput, TaskFormErrors, TaskFormValues } from '../../types/task';
import { addDays, toDateKey } from '../../utils/date';
import { formValuesToInput, hasErrors, validateTaskForm } from '../../utils/task';
import AppButton from '../ui/AppButton';
import AppInput from '../ui/AppInput';
import AppText from '../ui/AppText';
import Card from '../ui/Card';
import ChipGroup from '../ui/ChipGroup';
import ErrorBanner from '../ui/ErrorBanner';

interface TaskFormProps {
  initialValues?: TaskFormValues;
  submitLabel: string;
  onSubmit: (input: CreateTaskInput) => void;
  onValuesChange?: (values: TaskFormValues) => void; // для черновика
  // ЛР 7: пока идёт запрос на сервер, кнопка заблокирована и показывает «Сохранение…».
  isSubmitting?: boolean;
  submitError?: string | null; // ошибка сервера (400, 500, нет сети) — плашка над кнопкой
}

const EMPTY_VALUES: TaskFormValues = { title: '', subject: '', priority: 'medium', dueDate: '' };

// Быстрый выбор срока: подпись кнопки → функция, вычисляющая дату.
// Функция, а не готовая строка: «сегодня» должно считаться в момент нажатия,
// а не в момент загрузки файла.
const DUE_DATE_PRESETS: { label: string; getValue: () => string }[] = [
  { label: 'Сегодня', getValue: () => toDateKey(new Date()) },
  { label: 'Завтра', getValue: () => toDateKey(addDays(new Date(), 1)) },
  { label: 'Через неделю', getValue: () => toDateKey(addDays(new Date(), 7)) },
  { label: 'Без срока', getValue: () => '' },
];

export default function TaskForm({
  initialValues = EMPTY_VALUES,
  submitLabel,
  onSubmit,
  onValuesChange,
  isSubmitting = false,
  submitError = null,
}: TaskFormProps) {
  const [values, setValues] = useState<TaskFormValues>(initialValues);
  const [errors, setErrors] = useState<TaskFormErrors>({});

  // Обновляет одно поле. keyof + индексный тип не дают перепутать поле и тип значения.
  function changeField<K extends keyof TaskFormValues>(field: K, value: TaskFormValues[K]) {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    onValuesChange?.(nextValues);
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handleSubmit() {
    if (isSubmitting) return; // ЛР 7: повторная отправка, пока идёт запрос, невозможна
    // Проверка — в чистой функции. Форма только показывает её результат.
    const nextErrors = validateTaskForm(values);
    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      return;
    }
    onSubmit(formValuesToInput(values));
  }

  return (
    <Card style={styles.form}>
      {/* Подпись, поле и ошибка — один компонент AppInput. */}
      <AppInput
        label="Название"
        value={values.title}
        onChangeText={(text) => changeField('title', text)}
        placeholder="Например, подготовить отчёт"
        error={errors.title}
        maxLength={120}
      />

      <AppInput
        label="Предмет"
        value={values.subject}
        onChangeText={(text) => changeField('subject', text)}
        placeholder="Например, мобильная разработка"
        error={errors.subject}
        maxLength={80}
      />

      <View style={styles.field}>
        <AppText variant="label">Приоритет</AppText>
        {/* Generic ChipGroup: T = TaskPriority, поэтому priority в onChange — TaskPriority. */}
        <ChipGroup
          options={PRIORITY_OPTIONS}
          value={values.priority}
          onChange={(priority) => changeField('priority', priority)}
        />
      </View>

      <AppInput
        label="Срок (необязательно)"
        value={values.dueDate}
        onChangeText={(text) => changeField('dueDate', text)}
        placeholder="ГГГГ-ММ-ДД"
        error={errors.dueDate}
        hint="Например, 2026-12-01"
        maxLength={10}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <View style={styles.presets}>
        {DUE_DATE_PRESETS.map((preset) => (
          <AppButton
            key={preset.label}
            title={preset.label}
            variant="secondary"
            size="sm"
            onPress={() => changeField('dueDate', preset.getValue())}
          />
        ))}
      </View>

      {submitError && <ErrorBanner message={submitError} />}

      {/* loading — спиннер в кнопке, и она не нажимается (защита от двойного POST). */}
      <AppButton
        title={isSubmitting ? 'Сохранение…' : submitLabel}
        onPress={handleSubmit}
        loading={isSubmitting}
        style={styles.submit}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
  },
  field: {
    gap: spacing.sm,
  },
  presets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: -spacing.sm, // ближе к полю срока, к которому относятся
  },
  submit: {
    marginTop: spacing.xs,
  },
});
