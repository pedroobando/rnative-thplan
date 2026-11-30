import { Database } from 'bun:sqlite';
import { drizzle } from 'drizzle-orm/bun-sqlite';
import { mock } from 'bun:test';

import * as schema from '@/core/db/schemas';

/*
 * Harness de tests para las acciones de `core/actions`.
 *
 * ¿Por qué no se usa el cliente real?
 * `src/core/db/connections/client.ts` abre la base con `expo-sqlite`, que es
 * un módulo nativo: solo existe dentro del dispositivo o del emulador. En
 * `bun test` no se puede importar.
 *
 * Solución: se sustituye ese módulo por una base SQLite en memoria de
 * `bun:sqlite` con el MISMO schema de Drizzle. Así se prueban las acciones
 * de verdad (SQL real, constraints reales, `ON DELETE CASCADE` y `RESTRICT`
 * reales) sin necesitar un emulador.
 *
 * El mock debe registrarse ANTES de importar cualquier acción, porque las
 * acciones importan `db` en el momento de cargarse. Por eso este archivo se
 * importa el primero en cada test y las acciones se cargan después.
 */

/** Tablas que necesitan las acciones de ejercicios, semanas y entrenamientos. */
const SCHEMA_SQL = `
CREATE TABLE exercise_types (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL UNIQUE,
  has_break INTEGER NOT NULL DEFAULT 0,
  display_template TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE weeks (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  note TEXT,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE workout_days (
  id TEXT PRIMARY KEY NOT NULL,
  week_id TEXT NOT NULL REFERENCES weeks(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL,
  workout_date TEXT,
  day_type TEXT NOT NULL DEFAULT 'training',
  title TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE workout_blocks (
  id TEXT PRIMARY KEY NOT NULL,
  workout_day_id TEXT NOT NULL REFERENCES workout_days(id) ON DELETE CASCADE,
  exercise_type_id TEXT NOT NULL REFERENCES exercise_types(id) ON DELETE RESTRICT,
  step_order INTEGER NOT NULL,
  repetitions INTEGER NOT NULL DEFAULT 1,
  work_value REAL,
  work_unit TEXT,
  target_pace_or_time TEXT,
  rest_value REAL,
  rest_unit TEXT,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`;

/** Base en memoria usada por los tests. */
export const testSqlite = new Database(':memory:');

// Mismo comportamiento que el cliente real: las FK se aplican.
testSqlite.exec('PRAGMA foreign_keys = ON;');
testSqlite.exec(SCHEMA_SQL);

export const testDb = drizzle(testSqlite, { schema });

/**
 * Sustituye `@/core/db/connections/client` por la base en memoria.
 * `expoDatabase` se mantiene como stub porque algunas acciones lo usan
 * (`execSync`, `getFirstSync`).
 */
export const installTestDatabase = (): void => {
  mock.module('@/core/db/connections/client', () => ({
    db: testDb,
    expoDatabase: {
      execSync: (sql: string) => testSqlite.exec(sql),
      getFirstSync: <T>(sql: string) => testSqlite.query(sql).get() as T | null,
    },
  }));
};

/** Vacía las tablas de datos y deja el catálogo limpio entre tests. */
export const resetTestDatabase = (): void => {
  testSqlite.exec('DELETE FROM workout_blocks;');
  testSqlite.exec('DELETE FROM workout_days;');
  testSqlite.exec('DELETE FROM weeks;');
  testSqlite.exec('DELETE FROM exercise_types;');
};

/**
 * Cuenta las filas de una tabla. Sirve para comprobar los borrados en cascada.
 */
export const countRows = (
  table: 'exercise_types' | 'weeks' | 'workout_days' | 'workout_blocks',
): number => {
  const row = testSqlite.query(`SELECT COUNT(*) AS count FROM ${table}`).get() as {
    count: number;
  } | null;

  return row?.count ?? 0;
};

/** Crea un tipo de ejercicio directamente, saltándose la acción de alta. */
export const seedExerciseType = (
  id: string,
  name = `Tipo ${id}`,
): void => {
  testSqlite
    .query('INSERT INTO exercise_types (id, name) VALUES (?, ?)')
    .run(id, name);
};

/** Crea una semana directamente, saltándose la acción de alta. */
export const seedWeek = (
  id = 'week-1',
  name = 'Semana 1',
  startDate = '2026-01-05',
  endDate = '2026-01-11',
): void => {
  testSqlite
    .query('INSERT INTO weeks (id, name, start_date, end_date) VALUES (?, ?, ?, ?)')
    .run(id, name, startDate, endDate);
};

/** Crea un día de entrenamiento directamente, saltándose la acción de alta. */
export const seedWorkoutDay = (
  id = 'day-1',
  weekId = 'week-1',
  dayOfWeek = 1,
): void => {
  testSqlite
    .query('INSERT INTO workout_days (id, week_id, day_of_week) VALUES (?, ?, ?)')
    .run(id, weekId, dayOfWeek);
};

/** Crea un bloque de entrenamiento directamente, saltándose la acción de alta. */
export const seedWorkoutBlock = (
  id = 'block-1',
  workoutDayId = 'day-1',
  exerciseTypeId = 'ex-1',
  stepOrder = 1,
): void => {
  testSqlite
    .query(
      'INSERT INTO workout_blocks (id, workout_day_id, exercise_type_id, step_order) VALUES (?, ?, ?, ?)',
    )
    .run(id, workoutDayId, exerciseTypeId, stepOrder);
};

/** Borra un tipo de ejercicio directamente, saltándose la acción de borrado. */
export const deleteExerciseTypeRow = (id: string): void => {
  testSqlite.query('DELETE FROM exercise_types WHERE id = ?').run(id);
};

/** Borra los bloques de entrenamiento creados por `seedWorkoutBlockFor`. */
export const removeWorkoutBlocks = (): void => {
  testSqlite.exec('DELETE FROM workout_blocks;');
};

/**
 * Crea un día de entrenamiento con un bloque del tipo indicado.
 * Se usa para comprobar que un tipo de ejercicio en uso no se puede borrar.
 */
export const seedWorkoutBlockFor = (exerciseTypeId: string): void => {
  seedWeek();
  seedWorkoutDay();
  seedWorkoutBlock('block-1', 'day-1', exerciseTypeId, 1);
};
