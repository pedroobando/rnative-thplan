import { installTestDatabase } from './test-database';

/*
 * Carga las acciones de ejercicios con la base en memoria ya mockeada.
 *
 * El orden importa: `installTestDatabase()` sustituye el módulo
 * `@/core/db/connections/client` (que usa `expo-sqlite`, un módulo nativo)
 * ANTES de importar las acciones, porque estas capturan `db` al cargarse.
 */

installTestDatabase();

export const {
  createExerciseType,
  deleteExerciseType,
  getExerciseTypeById,
  getExerciseTypes,
  updateExerciseType,
} = await import('../index');
