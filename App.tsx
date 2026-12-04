// Главный (и пока единственный) экран приложения.
//
// Здесь живёт состояние — массив задач — и все функции, которые его меняют.
// Карточка и форма только показывают данные и сообщают о действиях пользователя.
// Такой порядок называют «единый источник правды»: задачи хранятся в одном месте.

import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import TaskCard from './src/components/TaskCard';
import TaskForm, { TaskFormValues } from './src/components/TaskForm';
import { Task, TaskFilter } from './src/types/task';

// Тестовые данные: разные предметы, приоритеты и статусы.
// Константа объявлена вне компонента: она создаётся один раз при загрузке файла,
// а не при каждой перерисовке экрана.
const INITIAL_TASKS: Task[] = [
  { id: '1', title: 'Подготовить отчёт по ЛР 1', subject: 'Лабораторный практикум', priority: 'high', isCompleted: false },
  { id: '2', title: 'Прочитать главу про индексы', subject: 'Распределённые базы данных', priority: 'medium', isCompleted: true },
  { id: '3', title: 'Решить задачи по сетям Петри', subject: 'Теория вычислительных процессов', priority: 'low', isCompleted: false },
  { id: '4', title: 'Собрать требования к ВКР', subject: 'Дипломное проектирование', priority: 'high', isCompleted: false },
  { id: '5', title: 'Повторить модель OSI', subject: 'Сетевые технологии', priority: 'medium', isCompleted: true },
];

// Кнопки фильтра (дополнительное задание).
const FILTERS: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Выполненные' },
];

// export default — этот компонент файл отдаёт «по умолчанию». Его забирает
// index.ts и регистрирует как корень приложения.
export default function App() {
  // Три независимых состояния экрана:
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS); // сами задачи
  const [isFormVisible, setIsFormVisible] = useState(false); // открыта ли форма
  const [filter, setFilter] = useState<TaskFilter>('all'); // выбранный фильтр

  // Всё, что можно вычислить из состояния, вычисляем, а не храним.
  // Эта строка выполняется при каждой перерисовке, поэтому счётчик всегда
  // совпадает с массивом. Отдельный useState для него пришлось бы обновлять
  // вручную в трёх местах, и рано или поздно он бы разошёлся с данными.
  const completedCount = tasks.filter((task) => task.isCompleted).length;

  // Фильтр влияет только на то, что показываем в списке.
  // Статистика выше считается по ВСЕМ задачам (tasks), а не по visibleTasks.
  const visibleTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.isCompleted;
    if (filter === 'completed') return task.isCompleted;
    return true; // 'all' — показываем всё
  });

  // Вызывается формой, когда пользователь нажал «Добавить» и поля прошли проверку.
  function handleAddTask(values: TaskFormValues) {
    const newTask: Task = {
      id: String(Date.now()), // миллисекунды с 1970 года — на этой ЛР достаточно уникально
      ...values, // spread: копируем title, subject, priority из формы
      isCompleted: false,
    };
    // Главное правило состояния в React: не менять старое значение, а давать новое.
    // tasks.push(newTask) изменил бы тот же самый массив — React сравнивает ссылки,
    // увидел бы «тот же массив» и не перерисовал бы экран.
    // [newTask, ...prevTasks] — НОВЫЙ массив: новая задача + все старые.
    //
    // setTasks(prev => ...) — форма с функцией: React передаёт в неё самое
    // свежее значение состояния. Так безопаснее, чем брать tasks из замыкания.
    setTasks((prevTasks) => [newTask, ...prevTasks]);
  }

  // Переключение статуса: map возвращает новый массив той же длины.
  // Нужную задачу заменяем НОВЫМ объектом с перевёрнутым isCompleted,
  // остальные задачи возвращаем как есть.
  function handleToggleTask(id: string) {
    setTasks((prevTasks) =>
      prevTasks.map((task) => (task.id === id ? { ...task, isCompleted: !task.isCompleted } : task)),
    );
  }

  // Удаление: filter возвращает новый массив без задачи с этим id.
  function handleDeleteTask(id: string) {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
  }

  // Текст для пустого списка: «пусто вообще» и «пусто под этим фильтром» — разные ситуации.
  const emptyText =
    tasks.length === 0 ? 'Список пока пуст' : 'Нет задач, подходящих под фильтр';

  return (
    // SafeAreaView добавляет отступы, чтобы контент не залез под вырез камеры
    // и системные панели. SafeAreaProvider вычисляет размеры этих зон.
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        {/* FlatList рисует только те строки, которые видны на экране (виртуализация).
            tasks.map(...) нарисовал бы сразу все — на длинном списке это тормозит. */}
        <FlatList
          data={visibleTasks} // массив, который показываем
          // keyExtractor — уникальный ключ строки. По ключам React понимает,
          // какая строка добавилась, удалилась или сдвинулась.
          keyExtractor={(task) => task.id}
          // renderItem вызывается для каждой видимой задачи и возвращает её разметку.
          // В карточку передаём задачу и наши функции — она вызовет их при нажатии.
          renderItem={({ item }) => (
            <TaskCard task={item} onToggle={handleToggleTask} onDelete={handleDeleteTask} />
          )}
          contentContainerStyle={styles.listContent}
          // Нажатие по кнопке при открытой клавиатуре сработает сразу, а не только закроет клавиатуру.
          keyboardShouldPersistTaps="handled"
          // Шапка списка прокручивается вместе с ним — на маленьком экране
          // форма не съедает место, отведённое под список.
          ListHeaderComponent={
            <View>
              <Text style={styles.appTitle}>Campus Planner</Text>
              <Text style={styles.stats}>
                Всего задач: {tasks.length} · Выполнено: {completedCount}
              </Text>

              <Pressable
                // Функция-обновление: берём текущее значение и инвертируем.
                onPress={() => setIsFormVisible((visible) => !visible)}
                style={styles.addButton}
                accessibilityRole="button"
              >
                <Text style={styles.addButtonText}>
                  {isFormVisible ? 'Скрыть форму' : '+ Добавить задачу'}
                </Text>
              </Pressable>

              {/* Форма показывается, только когда isFormVisible === true.
                  Передаём в неё handleAddTask — она вызовет его с готовыми значениями. */}
              {isFormVisible && <TaskForm onSubmit={handleAddTask} />}

              <View style={styles.filterRow}>
                {FILTERS.map((option) => {
                  const isActive = option.value === filter;
                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => setFilter(option.value)}
                      // Активный фильтр — тёмная заливка (требование доп. задания).
                      style={[styles.filterChip, isActive && styles.filterChipActive]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isActive }}
                    >
                      <Text style={[styles.filterText, isActive && styles.filterTextActive]}>
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          }
          // Показывается вместо строк, когда visibleTasks пуст.
          ListEmptyComponent={<Text style={styles.emptyText}>{emptyText}</Text>}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1, // занять весь экран
    backgroundColor: '#F2F4F8',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1B1F29',
  },
  stats: {
    fontSize: 15,
    color: '#5B6372',
    marginTop: 4,
    marginBottom: 16,
  },
  addButton: {
    backgroundColor: '#4F6BED',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#D3D8E0',
    backgroundColor: '#FFFFFF',
  },
  filterChipActive: {
    backgroundColor: '#1B1F29',
    borderColor: '#1B1F29',
  },
  filterText: {
    fontSize: 14,
    color: '#1B1F29',
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: '#5B6372',
    fontSize: 15,
    marginTop: 32,
  },
});
