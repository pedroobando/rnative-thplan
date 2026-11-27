import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { useThemeColor } from '@/hooks';

/** Pestañas de la app con sesión abierta. El gate del layout raíz ya protege este grupo. */
export default function AppLayout() {
  // Colores del tab bar, también desde los tokens del tema activo.
  const backgroundColor = useThemeColor(undefined, 'background');
  const activeTintColor = useThemeColor(undefined, 'primary');
  const inactiveTintColor = useThemeColor(undefined, 'text');
  const borderColor = useThemeColor(undefined, 'border');

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: activeTintColor,
        tabBarInactiveTintColor: inactiveTintColor,
        tabBarStyle: {
          backgroundColor,
          borderTopColor: borderColor,
        },
      }}>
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
        name="themed"
        options={{
          title: 'Tema',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color as string} />
          ),
        }}
      />

      <Tabs.Screen
        name="sample"
        options={{
          title: 'Ejemplos',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="flask-outline" size={size} color={color as string} />
          ),
        }}
      />

      {/* Perfil: accesible por enlace desde Inicio, sin pestaña propia. */}
      <Tabs.Screen name="profile" options={{ href: null, title: 'Perfil' }} />
    </Tabs>
  );
}
