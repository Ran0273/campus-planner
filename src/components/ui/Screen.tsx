// Каркас экрана: безопасная область, фон темы и общие отступы (UI-кит, пункт 3).
//
// В ЛР 2 каждый экран сам писал ScrollView, padding и фон. Теперь любой экран
// начинается с <Screen> или <Screen scroll>, и все экраны выглядят одинаково.

import { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme/spacing';

interface ScreenProps {
  children: ReactNode;
  scroll?: boolean; // обернуть содержимое в ScrollView (формы, детали)
  padded?: boolean; // стандартные отступы по краям
  // Какие края учитывать в безопасной области. Сверху отступ обычно даёт
  // заголовок навигатора, поэтому по умолчанию — только низ и бока.
  edges?: Edge[];
}

export default function Screen({
  children,
  scroll = false,
  padded = true,
  edges = ['bottom', 'left', 'right'],
}: ScreenProps) {
  const { colors } = useTheme();
  const paddingStyle = padded ? styles.padded : undefined;

  return (
    <SafeAreaView edges={edges} style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Два варианта содержимого: прокручиваемое или обычное. */}
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.scrollContent, paddingStyle]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.root, paddingStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  padded: {
    padding: spacing.md,
  },
  scrollContent: {
    gap: spacing.md,
    flexGrow: 1, // короткое содержимое всё равно растягивается на весь экран
  },
});
