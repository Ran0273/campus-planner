import { router } from 'expo-router';

export const routes = {
  list: '/',
  newTask: '/task/new',
  settings: '/settings',
  deadlines: '/deadlines',
  taskDetails: (id: string) => ({ pathname: '/task/[id]', params: { id } }) as const,
  editTask: (id: string) => ({ pathname: '/task/edit/[id]', params: { id } }) as const,
} as const;

export function goBackOrHome() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace(routes.list);
  }
}
