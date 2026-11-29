import { ScrollView } from 'react-native';

import { MenuItem, MenuProfileCard, MenuSection, ThemedView } from '@/components';
import { useAuth } from '@/hooks';

export default function MenusScreen() {
  const { athlete, signOut } = useAuth();

  return (
    <ThemedView className="flex-1">
      <ScrollView contentContainerClassName="gap-4 p-4 pb-8">
        {/* <View className="gap-1">
          <ThemedText type="subtitle">Menú</ThemedText>
          <ThemedText type="small" className="opacity-70">
            Tu cuenta y tus herramientas de entrenamiento
          </ThemedText>
        </View> */}

        {athlete ? (
          <MenuProfileCard
            name={athlete.fullName}
            email={athlete.email}
            avatarUri={athlete.avatarUri}
          />
        ) : null}

        <MenuSection title="Mi cuenta" subtitle="Datos personales y acceso">
          <MenuItem icon="person-circle-outline" label="Mi perfil" href="/profile" />
        </MenuSection>

        <MenuSection title="Mi entrenamiento" subtitle="Tu plan semanal y tus sesiones">
          <MenuItem icon="calendar-outline" label="Plan de entrenamiento" href="/weeks" />
          <MenuItem icon="walk-outline" label="Correr" href="/correr" />
        </MenuSection>

        <MenuSection title="Datos" subtitle="Tablas de datos">
          <MenuItem icon="barbell-outline" label="Tipos de ejercicio" href="/data/exercise-types" />
          <MenuItem icon="calendar-number-outline" label="Semanas" href="/data/weeks" />
          <MenuItem icon="today-outline" label="Días de entrenamiento" href="/data/workout-days" />
          <MenuItem
            icon="layers-outline"
            label="Bloques de ejercicio"
            href="/data/workout-blocks"
          />
        </MenuSection>

        <MenuSection title="Preferencias" subtitle="Apariencia de la aplicación">
          <MenuItem icon="color-palette-outline" label="Tema" href="/themed" />
        </MenuSection>

        <MenuSection title="Sesión">
          <MenuItem icon="log-out-outline" label="Cerrar sesión" onPress={signOut} destructive />
        </MenuSection>
      </ScrollView>
    </ThemedView>
  );
}
