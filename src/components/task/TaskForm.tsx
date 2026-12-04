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
  onValuesChange?: (values: TaskFormValues) => void;
  isSubmitting?: boolean;
  submitError?: string | null;
}

const EMPTY_VALUES: TaskFormValues = { title: '', subject: '', priority: 'medium', dueDate: '' };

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

  function changeField<K extends keyof TaskFormValues>(field: K, value: TaskFormValues[K]) {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    onValuesChange?.(nextValues);
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function handleSubmit() {
    if (isSubmitting) return;
    const nextErrors = validateTaskForm(values);
    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      return;
    }
    onSubmit(formValuesToInput(values));
  }

  return (
    <Card style={styles.form}>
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
    marginTop: -spacing.sm,
  },
  submit: {
    marginTop: spacing.xs,
  },
});
