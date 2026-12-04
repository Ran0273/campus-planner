// Настройки линтера ESLint: он ищет в коде ошибки и плохие приёмы.
// Правила берутся готовые, из набора Expo. Запуск: npm run lint
// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
]);
