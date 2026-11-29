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
      {/*
        Tema y Ejemplos: se ocultan de la barra, pero siguen siendo rutas
        navegables (las enlaza la pantalla Inicio y la pantalla Menú).

        En Expo Router 58 una pantalla que NO se declara en el layout queda
        fuera del navegador: el enlace no hace nada. Y `href: null` tampoco
        vale para ocultarla, porque además de esconder el botón saca la ruta
        del árbol de navegación. La forma correcta de ocultarla sin perder la
        ruta es `tabBarButton: () => null`.
      */}
      <Tabs.Screen
        name="themed"
        options={{ title: 'Tema', tabBarButton: () => null }}
      />

      <Tabs.Screen
        name="sample"
        options={{ title: 'Ejemplos', tabBarButton: () => null }}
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

      {/*
        Perfil: accesible por enlace, sin pestaña propia.

        NO se usa `href: null` para ocultarla: en Expo Router 58 esa opción
        saca la ruta del árbol de navegación, así que cualquier enlace a
        `/profile` acaba redirigiendo a la primera pestaña (Inicio) en vez de
        abrir el perfil. Con `tabBarButton: () => null` la pestaña no se pinta
        pero la ruta sigue siendo navegable.
      */}
      <Tabs.Screen
        name="profile"
        options={{ title: 'Perfil', tabBarButton: () => null }}
      />
    </Tabs>
  );
}
