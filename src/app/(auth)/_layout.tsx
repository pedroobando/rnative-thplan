import { Stack } from 'expo-router';

import { useAuth, useThemeColor } from '@/hooks';

/**
 * Pantallas sin sesión. Cada una tiene su propio guard: login solo si ya hay
 * atleta y registro solo si no lo hay. Si no se cumple, se delega en el index,
 * que sabe a dónde llevar según el estado.
 */
export default function AuthLayout() {
  const { status } = useAuth();
  const background = useThemeColor(undefined, 'background');

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: background } }}>
      <Stack.Protected guard={status === 'signed-out'} redirectTo="/">
        <Stack.Screen name="login" />
      </Stack.Protected>

      <Stack.Protected guard={status === 'no-athlete'} redirectTo="/">
        <Stack.Screen name="register" />
      </Stack.Protected>
    </Stack>
  );
}
