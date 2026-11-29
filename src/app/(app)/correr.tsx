import { StyleSheet } from 'react-native';

import { ThemedText, ThemedView } from '@/components';

/** Pantalla provisional: aún no ejecuta ninguna acción. */
export default function CorrerScreen() {
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Correr</ThemedText>
      <ThemedText type="small" style={styles.muted}>
        Próximamente.
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    gap: 8,
  },
  muted: {
    opacity: 0.7,
  },
});
