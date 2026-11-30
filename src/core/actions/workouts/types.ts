import type { WorkoutRestUnit, WorkoutWorkUnit } from './validation';

/**
 * Datos de entrada del CRUD de días y bloques de entrenamiento.
 *
 * Los ids no se aceptan en las actualizaciones: el día no cambia de semana y
 * el bloque no cambia de día ni de tipo de ejercicio.
 */

/**
 * Fila del día de entrenamiento.
 *
 * Se reexporta desde la capa de acciones para que las pantallas y los hooks
 * no tengan que importar el schema de la base de datos.
 */
export type { WorkoutDay } from '@/core/db/schemas';

/**
 * Fila del bloque de entrenamiento (un ejercicio con sus números).
 *
 * Se reexporta desde la capa de acciones para que las pantallas y los hooks
 * no tengan que importar el schema de la base de datos.
 */
export type { WorkoutBlock } from '@/core/db/schemas';

/** Datos para crear un día de entrenamiento dentro de una semana. */
export type CreateWorkoutDayInput = {
  /** Semana a la que pertenece el día. */
  weekId: string;
  /** 1 (lunes) a 7 (domingo). */
  dayOfWeek: number;
  /** Fecha concreta del entrenamiento, ISO '2026-11-09'. Opcional. */
  workoutDate?: string | null;
  /** 'training' (por defecto), 'rest' o 'race'. */
  dayType?: string | null;
  /** Título descriptivo del día. Opcional. */
  title?: string | null;
};

/** Datos editables de un día de entrenamiento. */
export type UpdateWorkoutDayInput = {
  dayOfWeek?: number | null;
  workoutDate?: string | null;
  dayType?: string | null;
  title?: string | null;
};

/** Datos para crear un bloque (ejercicio con sus números) dentro de un día. */
export type CreateWorkoutBlockInput = {
  /** Día al que pertenece el bloque. */
  workoutDayId: string;
  /** Tipo de ejercicio del catálogo. */
  exerciseTypeId: string;
  /** Orden dentro del día. Si no se pasa, se continua al final. */
  stepOrder?: number | null;
  /** Número de repeticiones (por defecto 1). */
  repetitions?: number | null;
  /** Cantidad de trabajo: 15 (min), 300 (m), 20 (reps)... */
  workValue?: number | null;
  /** Unidad del valor de trabajo. */
  workUnit?: WorkoutWorkUnit | string | null;
  /** Ritmo o tiempo objetivo ('Z2', '1:42 min'). */
  targetPaceOrTime?: string | null;
  /** Cantidad de descanso. */
  restValue?: number | null;
  /** Unidad del descanso ('min' o 'sec'). */
  restUnit?: WorkoutRestUnit | string | null;
  /** Notas libres de la entrenadora. */
  notes?: string | null;
};

/** Datos editables de un bloque de entrenamiento. */
export type UpdateWorkoutBlockInput = {
  stepOrder?: number | null;
  repetitions?: number | null;
  workValue?: number | null;
  workUnit?: WorkoutWorkUnit | string | null;
  targetPaceOrTime?: string | null;
  restValue?: number | null;
  restUnit?: WorkoutRestUnit | string | null;
  notes?: string | null;
};

/** Bloque a crear dentro de `replaceWorkoutDayBlocks` (sin id de día). */
export type WorkoutBlockDraft = Omit<CreateWorkoutBlockInput, 'workoutDayId' | 'stepOrder'>;
