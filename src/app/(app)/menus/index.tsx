import { ScrollView, StyleSheet, View } from 'react-native';

import {
  MenuItem,
  MenuProfileCard,
  MenuSection,
  ThemedText,
  ThemedView,
} from '@/components';
import { useAuth } from '@/hooks';

export default function MenusScreen() {
  const { athlete, signOut } = useAuth();

  return (
    <ThemedView style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <ThemedText type="subtitle">Menú</ThemedText>
          <ThemedText type="small" style={styles.muted}>
            Tu cuenta y tus herramientas de entrenamiento
          </ThemedText>
        </View>

        {athlete ? (
          <MenuProfileCard
            name={athlete.fullName}
            email={athlete.email}
            avatarUri={athlete.avatarUri}
          />
        ) : null}

        <MenuSection
          title="Mi entrenamiento"
          subtitle="Tu plan semanal y tus sesiones">
          <MenuItem icon="calendar-outline" label="Plan de entrenamiento" href="/weeks" />
          <MenuItem icon="walk-outline" label="Correr" href="/correr" />
        </MenuSection>

        <MenuSection title="Mi cuenta" subtitle="Datos personales y acceso">
          <MenuItem icon="person-circle-outline" label="Mi perfil" href="/profile" />
        </MenuSection>

        <MenuSection title="Preferencias" subtitle="Apariencia de la aplicación">
          <MenuItem icon="color-palette-outline" label="Tema" href="/themed" />
        </MenuSection>

        <MenuSection title="Sesión">
          <MenuItem
            icon="log-out-outline"
            label="Cerrar sesión"
            onPress={signOut}
            destructive
          />
        </MenuSection>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },
  header: {
    gap: 4,
  },
  muted: {
    opacity: 0.7,
  },
});
