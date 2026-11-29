/** Tipos de día admitidos por `workout_days.day_type`. */
export type DayType = 'training' | 'rest' | 'race';

/**
 * Etiqueta legible de cada tipo de día.
 *
 * Vive aquí para que el badge y cualquier otro componente que necesite el
 * texto (por ejemplo, las etiquetas de accesibilidad) usen la misma fuente.
 */
export const dayTypeLabels: Record<DayType, string> = {
  training: 'Entrenamiento',
  rest: 'Descanso',
  race: 'Carrera',
};

/** Etiqueta legible de un tipo de día. */
export const getDayTypeLabel = (dayType: DayType): string => {
  return dayTypeLabels[dayType];
};
