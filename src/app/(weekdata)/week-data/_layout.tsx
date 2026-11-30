import { CreatePlanTabs } from '@/components/weeks/create-plan-tabs';

/**
 * Pestañas de la gestión del plan (semana, días, bloques y volver).
 * Las pantallas de cada pestaña son las rutas de esta carpeta.
 *
 * `anchor` decide qué pestaña se abre primero: la de "Semana".
 */
export const unstable_settings = {
  anchor: 'semana',
};

export default function WeekDataLayout() {
  return <CreatePlanTabs />;
}
