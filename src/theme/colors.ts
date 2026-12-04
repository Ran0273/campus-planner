export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  card: string;
  cardMuted: string;
  text: string;
  textSecondary: string;
  border: string;
  primary: string;
  onPrimary: string;
  danger: string;
  success: string;
  warning: string;
  priorityLow: string;
  priorityMedium: string;
  priorityHigh: string;
}

export const lightColors: ThemeColors = {
  background: '#F2F4F8',
  card: '#FFFFFF',
  cardMuted: '#F6F7FA',
  text: '#1B1F29',
  textSecondary: '#5B6372',
  border: '#E3E6EC',
  primary: '#4F6BED',
  onPrimary: '#FFFFFF',
  danger: '#D64545',
  success: '#2E9D5B',
  warning: '#D98E04',
  priorityLow: '#2E9D5B',
  priorityMedium: '#D98E04',
  priorityHigh: '#D64545',
};

export const darkColors: ThemeColors = {
  background: '#0F1218',
  card: '#1A1F2A',
  cardMuted: '#151A23',
  text: '#E8EBF2',
  textSecondary: '#9AA3B5',
  border: '#2A3140',
  primary: '#7088F5',
  onPrimary: '#FFFFFF',
  danger: '#F06A6A',
  success: '#4CC283',
  warning: '#F0B13A',
  priorityLow: '#4CC283',
  priorityMedium: '#F0B13A',
  priorityHigh: '#F06A6A',
};

export const palettes: Record<ThemeMode, ThemeColors> = {
  light: lightColors,
  dark: darkColors,
};
