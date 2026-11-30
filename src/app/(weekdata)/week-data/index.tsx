import { Redirect } from 'expo-router';

/**
 * Ruta de entrada de la gestión del plan: lleva a la primera pestaña real
 * ("Semana"). Existe para que `/week-data` sea una ruta válida.
 */
export default function WeekDataIndex() {
  return <Redirect href="/week-data/semana" />;
}
