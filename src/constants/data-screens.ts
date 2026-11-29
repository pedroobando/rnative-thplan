/** Identificadores de las pantallas de la sección "Datos" (segmento dinámico de la ruta). */
export const DATA_SCREEN_NAMES = [
  'exercise-types',
  'weeks',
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
  'exercise-types': {
    title: 'Tipos de ejercicio',
    subtitle: 'Catálogo de tipos de ejercicio (tabla exercise_types)',
  },
  weeks: {
    title: 'Semanas',
    subtitle: 'Microciclos de entrenamiento (tabla weeks)',
  },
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
