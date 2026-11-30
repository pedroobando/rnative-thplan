import { installTestDatabase } from '@/core/actions/tests/test-database';

/*
 * Carga las acciones de días y bloques con la base en memoria ya mockeada.
 *
 * El orden importa: `installTestDatabase()` sustituye el módulo
 * `@/core/db/connections/client` (que usa `expo-sqlite`, un módulo nativo)
 * ANTES de importar las acciones, porque estas capturan `db` al cargarse.
 */

installTestDatabase();

export const {
  createWorkoutBlock,
  createWorkoutDay,
  deleteWorkoutBlock,
  deleteWorkoutDay,
  findWorkoutBlockById,
  findWorkoutDayById,
  getNextStepOrder,
  getWorkoutBlockIds,
  getWorkoutDay,
  reorderWorkoutBlocks,
  replaceWorkoutDayBlocks,
  updateWorkoutBlock,
  updateWorkoutDay,
} = await import('../index');
