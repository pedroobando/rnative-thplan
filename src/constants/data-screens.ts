/**
 * Identificadores de las pantallas de la sección "Datos" (segmento dinámico de la ruta).
 *
 * "exercise-types" no aparece aquí: tiene su propia pantalla estática
 * (`app/(app)/data/exercise-types/index.tsx`) con el CRUD completo. Las rutas
 * estáticas tienen prioridad sobre las dinámicas, así que `/data/exercise-types`
 * nunca llega a `data/[nameScreen]`.
 *
 * "weeks" tampoco aparece aquí: su pantalla con el CRUD de la tabla de semanas
 * vive en el grupo `(weekdata)` (`app/(weekdata)/week-data/index.tsx`), así que
 * `/week-data` es su propia ruta, fuera de la sección dinámica `data/...`.
 */
export const DATA_SCREEN_NAMES = [
  'workout-days',
  'workout-blocks',
] as const;

export type DataScreenName = (typeof DATA_SCREEN_NAMES)[number];

export type DataScreenInfo = {
  /** Título legible de la pantalla. */
  title: string;
  /** Subtítulo con la descripción y la tabla asociada. */
  subtitle: string;
};

/** Título y subtítulo de cada tabla de datos, indexados por `nameScreen`. */
export const DATA_SCREENS: Record<DataScreenName, DataScreenInfo> = {
  'workout-days': {
    title: 'Días de entrenamiento',
    subtitle: 'Días dentro de una semana (tabla workout_days)',
  },
  'workout-blocks': {
    title: 'Bloques de ejercicio',
    subtitle: 'Ejercicios de cada día (tabla workout_blocks)',
  },
};

/** Comprueba si un valor de ruta corresponde a una pantalla de datos válida. */
export const isDataScreenName = (value: string | undefined): value is DataScreenName =>
  value !== undefined && (DATA_SCREEN_NAMES as readonly string[]).includes(value);
