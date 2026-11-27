import { useEffect } from 'react';

import { SplashScreen, Stack, ThemeProvider } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AuthProvider } from '@/context';
import '@/global.css';
import { useAppNavigationTheme, useAuth, useDatabaseMigrations, useThemeColor } from '@/hooks';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // Tema de navegación (Expo Router) sincronizado con los tokens de Uniwind.
  const navigationTheme = useAppNavigationTheme();

  const backgroundColor = useThemeColor(undefined, 'background');

  // Las tablas deben existir antes de mostrar cualquier pantalla que consulte core.
  const { success, error } = useDatabaseMigrations();

  useEffect(() => {
    if (success || error) {
      SplashScreen.hideAsync();
    }
  }, [success, error]);

  if (error) {
    throw error;
  }

  if (!success) {
    return null;
  }

  // El AuthProvider va DESPUÉS de las migraciones: su estado inicial lee la tabla athlete.
  return (
    <GestureHandlerRootView style={{ backgroundColor, flex: 1 }}>
      <ThemeProvider value={navigationTheme}>
        <AuthProvider>
          <RootStack />
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

/**
 * Gate de autenticación. `Stack.Protected` redirige solo: si el estado cambia
 * con la pantalla abierta, la lleva a `redirectTo`.
 */
function RootStack() {
  const { status } = useAuth();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Siempre accesible: decide a dónde ir según el estado. */}
      <Stack.Screen name="index" />

      <Stack.Protected
        guard={status === 'signed-in'}
        redirectTo={status === 'no-athlete' ? '/register' : '/login'}
      >
        <Stack.Screen name="(app)" />
      </Stack.Protected>

      <Stack.Protected guard={status !== 'signed-in'} redirectTo="/home">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}
