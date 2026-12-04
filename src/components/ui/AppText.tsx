import { StyleSheet, Text, TextProps } from 'react-native';

import { useTheme } from '../../context/ThemeContext';
import { ThemeColors } from '../../theme/colors';
import { fontSize } from '../../theme/spacing';

type Variant = 'title' | 'heading' | 'body' | 'label' | 'caption';
type Tone = 'default' | 'secondary' | 'primary' | 'danger' | 'success' | 'onPrimary';

interface AppTextProps extends TextProps {
  variant?: Variant;
  tone?: Tone;
}

const TONE_TO_COLOR: Record<Tone, keyof ThemeColors> = {
  default: 'text',
  secondary: 'textSecondary',
  primary: 'primary',
  danger: 'danger',
  success: 'success',
  onPrimary: 'onPrimary',
};

export default function AppText({ variant = 'body', tone = 'default', style, ...rest }: AppTextProps) {
  const { colors } = useTheme();
  return <Text style={[styles[variant], { color: colors[TONE_TO_COLOR[tone]] }, style]} {...rest} />;
}

const styles = StyleSheet.create({
  title: { fontSize: fontSize.xl, fontWeight: '700' },
  heading: { fontSize: fontSize.lg, fontWeight: '700' },
  body: { fontSize: fontSize.md },
  label: { fontSize: fontSize.sm, fontWeight: '600' },
  caption: { fontSize: fontSize.xs },
});
