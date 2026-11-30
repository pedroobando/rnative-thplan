import type { ExerciseType, Week, WorkoutBlock, WorkoutDay } from '@/core/db/schemas';

/**
 * Tipos de lectura del plan de entrenamiento.
 *
 * Bloque de un día con su tipo de ejercicio resuelto (puede ser null).
 */
export type PlanBlock = WorkoutBlock & { exerciseType: ExerciseType | null };

/** Día de entrenamiento con sus bloques ordenados por `stepOrder`. */
export type PlanDay = WorkoutDay & { blocks: PlanBlock[] };

/** Semana con sus días ordenados por `dayOfWeek`. */
export type PlanWeek = Week & { days: PlanDay[] };

/**
 * Datos de entrada del CRUD de semanas (microciclos).
 *
 * El id no se acepta: lo genera la capa de acciones al crear y solo se usa
 * para leer, editar o borrar.
 */

/**
 * Fila de la semana.
 *
 * Se reexporta desde la capa de acciones para que las pantallas y los hooks
 * no tengan que importar el schema de la base de datos.
 */
export type { Week } from '@/core/db/schemas';

/** Datos para crear una semana. */
export type CreateWeekInput = {
  /** Nombre del microciclo ('Semana 2 - Carga'). */
  name: string;
  /** Nota libre del microciclo. Opcional. */
  note?: string | null;
  /** Fecha de inicio en formato ISO: '2026-11-09'. */
  startDate: string;
  /** Fecha de fin en formato ISO: '2026-11-15'. */
  endDate: string;
};

/**
 * Datos editables de una semana.
 *
 * Todos los campos son opcionales: los que no llegan se conservan tal como
 * estaban en la base de datos.
 */
export type UpdateWeekInput = {
  name?: string | null;
  note?: string | null;
  startDate?: string | null;
  endDate?: string | null;
};
