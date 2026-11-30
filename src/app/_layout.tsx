import { useEffect } from 'react';

import { SplashScreen, Stack, ThemeProvider } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import '@/global.css';
import { useAppNavigationTheme, useAuth, useDatabaseMigrations, useThemeColor } from '@/hooks';
import { useAuthStore } from '@/store';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // Tema de navegación (Expo Router) sincronizado con los tokens de Uniwind.
  const navigationTheme = useAppNavigationTheme();

  const backgroundColor = useThemeColor(undefined, 'background');

  // Las tablas deben existir antes de mostrar cualquier pantalla que consulte core.
  const { success, error } = useDatabaseMigrations();

  // La sesión se lee de la base de datos: solo se hidrata cuando las tablas existen.
  const hydrateAuth = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    if (success) {
      hydrateAuth();
    }
  }, [success, hydrateAuth]);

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

  return (
    <GestureHandlerRootView style={{ backgroundColor, flex: 1 }}>
      <ThemeProvider value={navigationTheme}>
        <RootStack />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

/**
 * Gate de autenticación. `Stack.Protected` redirige solo: si el estado cambia
 * con la pantalla abierta, la lleva a `redirectTo`.
 */
const RootStack = () => {
  const { status } = useAuth();

  // Mientras no se hidrate, los guards verían un estado falso y redirigirían mal.
  if (status === 'loading') {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Siempre accesible: decide a dónde ir según el estado. */}
      <Stack.Screen name="index" />

      <Stack.Protected
        guard={status === 'signed-in'}
        redirectTo={status === 'no-athlete' ? '/register' : '/login'}
      >
        <Stack.Screen name="(app)" />
        <Stack.Screen name="(weekdata)" />
      </Stack.Protected>

      <Stack.Protected guard={status !== 'signed-in'} redirectTo="/home">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
};
