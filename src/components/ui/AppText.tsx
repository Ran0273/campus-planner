// Текст с цветом и размером из дизайн-токенов.
//
// В ЛР 2 почти каждый <Text> выглядел так:
//   <Text style={[styles.x, { color: colors.textSecondary }]}>...</Text>
// Теперь: <AppText tone="secondary">...</AppText>. Цвет берётся из темы сам.

import { StyleSheet, Text, TextProps } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { ThemeColors } from '../../theme/colors';
import { fontSize } from '../../theme/spacing';

type Variant = 'title' | 'heading' | 'body' | 'label' | 'caption'; // размер и жирность
type Tone = 'default' | 'secondary' | 'primary' | 'danger' | 'success' | 'onPrimary'; // цвет

// extends TextProps — AppText принимает ВСЕ свойства обычного Text
// (numberOfLines, style, onPress...) плюс свои variant и tone.
interface AppTextProps extends TextProps {
  variant?: Variant;
  tone?: Tone;
}

// Какой токен цвета соответствует каждому тону.
// keyof ThemeColors — имя любого токена: 'text', 'danger'...
const TONE_TO_COLOR: Record<Tone, keyof ThemeColors> = {
  default: 'text',
  secondary: 'textSecondary',
  primary: 'primary',
  danger: 'danger',
  success: 'success',
  onPrimary: 'onPrimary',
};

// ...rest — «все остальные props»: собираем их в объект и передаём в Text как есть.
export default function AppText({ variant = 'body', tone = 'default', style, ...rest }: AppTextProps) {
  const { colors } = useTheme();
  // style из props идёт последним — можно переопределить что угодно снаружи.
  return <Text style={[styles[variant], { color: colors[TONE_TO_COLOR[tone]] }, style]} {...rest} />;
}

const styles = StyleSheet.create({
  title: { fontSize: fontSize.xl, fontWeight: '700' },
  heading: { fontSize: fontSize.lg, fontWeight: '700' },
  body: { fontSize: fontSize.md },
  label: { fontSize: fontSize.sm, fontWeight: '600' },
  caption: { fontSize: fontSize.xs },
});
