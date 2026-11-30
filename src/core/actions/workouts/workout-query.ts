import { asc, eq, sql } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { type WorkoutBlock, type WorkoutDay, workoutBlocks, workoutDays } from '@/core/db/schemas';

/**
 * Lecturas auxiliares del CRUD de días y bloques.
 *
 * El driver de `drizzle-orm/expo-sqlite` es SÍNCRONO: `.all()` / `.sync()`,
 * nunca `await`.
 */

/** Busca un día de entrenamiento por id. Devuelve null si no existe. */
export const findWorkoutDayById = (id: string): WorkoutDay | null => {
  return db.select().from(workoutDays).where(eq(workoutDays.id, id)).all()[0] ?? null;
};

/** Busca un bloque de entrenamiento por id. Devuelve null si no existe. */
export const findWorkoutBlockById = (id: string): WorkoutBlock | null => {
  return db.select().from(workoutBlocks).where(eq(workoutBlocks.id, id)).all()[0] ?? null;
};

/**
 * Indica si la semana ya tiene un día para ese `dayOfWeek`.
 * `excludeDayId` permite ignorar el propio día al editarlo.
 */
export const isDayOfWeekTakenInWeek = (
  weekId: string,
  dayOfWeek: number,
  excludeDayId?: string,
): boolean => {
  const rows = db
    .select({ id: workoutDays.id, dayOfWeek: workoutDays.dayOfWeek })
    .from(workoutDays)
    .where(eq(workoutDays.weekId, weekId))
    .all();

  return rows.some((row) => row.id !== excludeDayId && row.dayOfWeek === dayOfWeek);
};

/** Orden que tendría el siguiente bloque añadido a un día (max + 1). */
export const getNextStepOrder = (workoutDayId: string): number => {
  const row = db
    .select({ max: sql<number | null>`MAX(${workoutBlocks.stepOrder})` })
    .from(workoutBlocks)
    .where(eq(workoutBlocks.workoutDayId, workoutDayId))
    .all()[0];

  return (row?.max ?? 0) + 1;
};

/** Ids de los bloques de un día, ordenados por `stepOrder`. */
export const getWorkoutBlockIds = (workoutDayId: string): string[] => {
  return db
    .select({ id: workoutBlocks.id })
    .from(workoutBlocks)
    .where(eq(workoutBlocks.workoutDayId, workoutDayId))
    .orderBy(asc(workoutBlocks.stepOrder))
    .all()
    .map((row) => row.id);
};
