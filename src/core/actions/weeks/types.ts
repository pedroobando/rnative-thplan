import type { ExerciseType, Week, WorkoutBlock, WorkoutDay } from '@/core/db/schemas';

/** Bloque de un día con su tipo de ejercicio resuelto (puede ser null). */
export type PlanBlock = WorkoutBlock & { exerciseType: ExerciseType | null };

/** Día de entrenamiento con sus bloques ordenados por `stepOrder`. */
export type PlanDay = WorkoutDay & { blocks: PlanBlock[] };

/** Semana con sus días ordenados por `dayOfWeek`. */
export type PlanWeek = Week & { days: PlanDay[] };
