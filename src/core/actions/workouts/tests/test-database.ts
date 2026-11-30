/*
 * Harness de tests del CRUD de días y bloques.
 *
 * El harness compartido vive en `src/core/actions/testing/test-database.ts`:
 * una única base SQLite en memoria con el schema real, sustituida por mock
 * en `@/core/db/connections/client` (que usa `expo-sqlite`, un módulo nativo
 * que no existe fuera del dispositivo).
 *
 * Aquí solo se reexporta lo que usan estos tests.
 */

export {
  countRows,
  installTestDatabase,
  resetTestDatabase,
  seedExerciseType,
  seedWeek,
  seedWorkoutBlock,
  seedWorkoutDay,
} from '@/core/actions/tests/test-database';
