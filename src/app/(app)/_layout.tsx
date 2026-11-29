import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useThemeColor } from '@/hooks';

/** Pestañas de la app con sesión abierta. El gate del layout raíz ya protege este grupo. */
export default function AppLayout() {
  // Colores del tab bar, también desde los tokens del tema activo.
  const backgroundColor = useThemeColor(undefined, 'background');
  const activeTintColor = useThemeColor(undefined, 'primary');
  const inactiveTintColor = useThemeColor(undefined, 'text');
  const borderColor = useThemeColor(undefined, 'border');

  return (
    // Solo el borde superior: hora, notificaciones, batería y red quedan fuera del contenido.
    // El tab bar ya respeta el borde inferior por su cuenta.
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor }}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: activeTintColor,
          tabBarInactiveTintColor: inactiveTintColor,
          tabBarStyle: {
            backgroundColor,
            borderTopColor: borderColor,
          },
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            title: 'Inicio',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home-outline" size={size} color={color as string} />
            ),
          }}
        />

        <Tabs.Screen
          name="weeks"
          options={{
            title: 'Plan',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="calendar-outline" size={size} color={color as string} />
            ),
          }}
        />

        <Tabs.Screen
          name="correr"
          options={{
            title: 'Correr',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="walk-outline" size={size} color={color as string} />
            ),
          }}
        />

        <Tabs.Screen
          name="menus"
          options={{
            title: 'Menu',
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="menu-outline" size={size} color={color as string} />
            ),
          }}
        />

        {/* <Tabs.Screen name="profile" options={{ title: 'Perfil', tabBarButton: () => null }} /> */}
        {/* <Tabs.Screen
          name="themed"
          options={{ title: 'Tema', tabBarButton: () => null }}
        />

        <Tabs.Screen
          name="sample"
          options={{ title: 'Ejemplos', tabBarButton: () => null }}
        /> */}
      </Tabs>
    </SafeAreaView>
  );
}
