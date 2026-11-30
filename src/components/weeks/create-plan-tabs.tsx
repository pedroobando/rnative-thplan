import { Ionicons } from '@expo/vector-icons';
import { router, Tabs } from 'expo-router';

import { useThemeColor } from '@/hooks/shared/use-theme-color';

/**
 * Pestañas de la gestión del plan: semana, días, bloques y una pestaña para
 * volver a la sección de semanas de la app.
 *
 * Cada pestaña es una ruta del grupo `week-data` (`semana`, `dias`, `bloques`,
 * `back`); este componente solo declara el `Tabs` y sus opciones. Las rutas
 * del `Tabs` de Expo Router deben existir como archivos, por eso `back` tiene
 * su archivo, aunque la pestaña nunca llega a mostrarse.
 *
 * El drill-down de cada pestaña (semana → día → bloques) irá en una subcarpeta
 * con su propio `Stack`, de forma que se apile sin tapar este tab bar.
 */
export const CreatePlanTabs = () => {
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
      {/*
        Ruta de entrada del grupo (`/week-data`): redirige a la primera
        pestaña real. Se declara oculta porque el tab bar solo debe enseñar las
        tres pestañas de trabajo y la de "Plan".
      */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Semana',
          tabBarItemStyle: { display: 'none' },
        }}
      />

      <Tabs.Screen
        name="semana"
        options={{
          title: 'Semana',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar-outline" size={size} color={color as string} />
          ),
        }}
      />

      <Tabs.Screen
        name="dias"
        options={{
          title: 'Días',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="today-outline" size={size} color={color as string} />
          ),
        }}
      />

      <Tabs.Screen
        name="bloques"
        options={{
          title: 'Bloques',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="barbell-outline" size={size} color={color as string} />
          ),
        }}
      />

      <Tabs.Screen
        name="back"
        options={{
          title: 'Plan',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="arrow-back-outline" size={size} color={color as string} />
          ),
        }}
        listeners={{
          // Esta pestaña no se queda seleccionada: navega a la sección de semanas.
          tabPress: (event) => {
            event.preventDefault();
            router.replace('/weeks');
          },
        }}
      />
    </Tabs>
  );
};
