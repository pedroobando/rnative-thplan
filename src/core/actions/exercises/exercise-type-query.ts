import { eq, sql } from 'drizzle-orm';

import { db } from '@/core/db/connections/client';
import { type ExerciseType, exerciseTypes, workoutBlocks } from '@/core/db/schemas';

/**
 * Lecturas auxiliares del CRUD de tipos de ejercicio.
 *
 * El driver de `drizzle-orm/expo-sqlite` es SÍNCRONO: `.all()` / `.sync()`,
 * nunca `await`.
 */

/** Busca un tipo de ejercicio por id. Devuelve null si no existe. */
export const findExerciseTypeById = (id: string): ExerciseType | null => {
  return db.select().from(exerciseTypes).where(eq(exerciseTypes.id, id)).all()[0] ?? null;
};

/**
 * Comprueba si el nombre ya está en uso por OTRO tipo de ejercicio.
 * La comparación ignora mayúsculas y espacios sobrantes: para la UI es más
 * intuitivo que "Calentamiento" y "calentamiento" sean el mismo tipo.
 */
export const isExerciseTypeNameTaken = (name: string, excludeId?: string): boolean => {
  const rows = db
    .select({ id: exerciseTypes.id })
    .from(exerciseTypes)
    .where(sql`lower(trim(${exerciseTypes.name})) = lower(trim(${name}))`)
    .all();

  return rows.some((row) => row.id !== excludeId);
};

/**
 * Indica si algún bloque de entrenamiento referencia este tipo de ejercicio.
 * La FK de `workout_blocks` es `ON DELETE RESTRICT`, así que borrarlo
 * mientras esté en uso fallaría en la base de datos.
 */
export const isExerciseTypeInUse = (id: string): boolean => {
  const rows = db
    .select({ id: workoutBlocks.id })
    .from(workoutBlocks)
    .where(eq(workoutBlocks.exerciseTypeId, id))
    .all();

  return rows.length > 0;
};
