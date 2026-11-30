import { installTestDatabase } from '@/core/actions/tests/test-database';

/*
 * Carga las acciones de semanas con la base en memoria ya mockeada.
 *
 * El orden importa: `installTestDatabase()` sustituye el módulo
 * `@/core/db/connections/client` (que usa `expo-sqlite`, un módulo nativo)
 * ANTES de importar las acciones, porque estas capturan `db` al cargarse.
 */

installTestDatabase();

export const { createWeek, deleteWeek, findWeekById, getWeeks, getWeeksPlan, updateWeek } =
  await import('../index');
