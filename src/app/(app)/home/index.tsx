import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedPress, ThemedText, ThemedView } from '@/components';
import { useSeedExamplePlan, useThemeColor } from '@/hooks';

/**
 * Pantalla temporal de home: solo el título y el panel de desarrollo para
 * recargar el plan de ejemplo.
 */
export default function HomeScreen() {
  const border = useThemeColor(undefined, 'border');

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">home</ThemedText>

      {__DEV__ ? <SeedExamplePanel border={border} /> : null}
    </ThemedView>
  );
}

/**
 * Panel de desarrollo para cargar el plan de ejemplo en la base de datos.
 *
 * Solo existe en `__DEV__`: los datos de ejemplo nunca deben colarse en una
 * app real. Pulsarlo reemplaza las filas seed-* (las ediciones sobre ellas se pierden).
 */
const SeedExamplePanel = ({ border }: { border: string | undefined }) => {
  const { state, message, seeded, seed } = useSeedExamplePlan();

  const handlePress = () => {
    seed();
    router.push('/weeks');
  };

  return (
    <View style={[styles.devPanel, { borderTopColor: border }]}>
      <ThemedPress
        type="primary"
        onPress={handlePress}
        disabled={state === 'seeding'}
        accessibilityLabel="Recargar el plan de ejemplo en la base de datos"
      >
        <ThemedText type="semiBold">
          {state === 'seeding'
            ? 'Cargando…'
            : seeded
              ? 'Recargar plan de ejemplo'
              : 'Cargar plan de ejemplo'}
        </ThemedText>
      </ThemedPress>
      {state === 'error' && message ? (
        <ThemedText type="small" style={styles.error}>{`Error: ${message}`}</ThemedText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 16 },
  devPanel: { gap: 8, paddingVertical: 12, borderTopWidth: 1 },
  error: { opacity: 0.8 },
});
