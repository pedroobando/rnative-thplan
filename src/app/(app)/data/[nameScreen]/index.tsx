import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { ThemedText, ThemedView } from '@/components';
import { DATA_SCREENS, isDataScreenName } from '@/constants';

export default function DataScreen() {
  const { nameScreen } = useLocalSearchParams<{ nameScreen: string }>();

  if (!isDataScreenName(nameScreen)) {
    return (
      <ThemedView style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content}>
          <ThemedText type="title">Pantalla no encontrada</ThemedText>
          <ThemedText>La tabla solicitada no existe en la sección de datos.</ThemedText>
        </ScrollView>
      </ThemedView>
    );
  }

  const screen = DATA_SCREENS[nameScreen];

  return (
    <ThemedView style={styles.flex}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText type="title">{screen.title}</ThemedText>
        <ThemedText>{screen.subtitle}</ThemedText>
        <ThemedText>Gestión de esta tabla: pendiente de implementar</ThemedText>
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
    gap: 12,
  },
});
