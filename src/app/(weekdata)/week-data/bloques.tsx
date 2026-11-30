import { StyleSheet } from 'react-native';

import { PlanTabPlaceholder } from '@/components/weeks/plan-tab-placeholder';
import { ScreenHeader } from '@/components/ui/screen-header';
import { ThemedView } from '@/components/themed/themed-view';

/**
 * Pestaña "Bloques": bloques de ejercicio de cada día.
 *
 * Todavía no tiene contenido: su editor llega en la fase siguiente.
 */
export default function BlockTabScreen() {
  return (
    <ThemedView style={styles.container}>
      <ScreenHeader title="Bloques" subtitle="Bloques de ejercicio de cada día" />
      <PlanTabPlaceholder
        description="Crear y actualizar bloques de ejercicio de cada día."
        hint="Elige un día en la pestaña “Días” para ver y editar sus bloques."
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
