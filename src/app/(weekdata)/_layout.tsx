import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useThemeColor } from '@/hooks';

/**
 * Grupo de rutas de datos del plan (semanas).
 *
 * Vive fuera de las pestañas de `(app)` para que estas pantallas se abran
 * como una pila: así la pantalla puede mostrar su propia flecha de "volver".
 */
export default function WeekDataLayout() {
  // Colores del tema activo, también para el fondo de la pantalla.
  const backgroundColor = useThemeColor(undefined, 'background');

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor }}>
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaView>
  );
}
