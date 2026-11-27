import { Redirect } from 'expo-router';

import { useAuth } from '@/hooks';

/** Punto de entrada: envía a registro, login o inicio según el estado de sesión. */
export default function IndexScreen() {
  const { status } = useAuth();

  if (status === 'signed-in') {
    return <Redirect href="/home" />;
  }

  if (status === 'no-athlete') {
    return <Redirect href="/register" />;
  }

  return <Redirect href="/login" />;
}
