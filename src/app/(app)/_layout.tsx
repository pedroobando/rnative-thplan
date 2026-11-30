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

        {/*
          Pantallas que se abren desde el menú (perfil, tema y tablas de datos).
          En el `Tabs` de JS de Expo Router 58 solo se renderizan las rutas
          declaradas en el layout: las que existen únicamente en el sistema de
          archivos se redirigen a la pestaña inicial y nunca se muestran.
          Se declaran aquí y se ocultan del tab bar con
          `tabBarItemStyle: { display: 'none' }` (con `href: null` la pantalla
          quedaría inalcanzable).
        */}
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Perfil',
            tabBarItemStyle: { display: 'none' },
          }}
        />

        <Tabs.Screen
          name="themed"
          options={{
            title: 'Tema',
            tabBarItemStyle: { display: 'none' },
          }}
        />

        <Tabs.Screen
          name="data/[nameScreen]"
          options={{
            title: 'Datos',
            tabBarItemStyle: { display: 'none' },
          }}
        />

        {/*
          "Tipos de ejercicio" tiene su propia pantalla (con CRUD completo), así
          que se declara como ruta estática. Las rutas estáticas tienen prioridad
          sobre las dinámicas en el enrutado de Expo Router: `/data/exercise-types`
          resuelve siempre aquí y nunca cae en `data/[nameScreen]`.
        */}
        <Tabs.Screen
          name="data/exercise-types"
          options={{
            title: 'Tipos de ejercicio',
            tabBarItemStyle: { display: 'none' },
          }}
        />

        {/*
          "Semanas" (lista + pestañas de creación) ya no vive en las pestañas:
          está en el grupo `(weekdata)`, que se abre como pila y muestra su
          propia flecha de "volver". Por eso aquí no se declara.
        */}
      </Tabs>
    </SafeAreaView>
  );
}
