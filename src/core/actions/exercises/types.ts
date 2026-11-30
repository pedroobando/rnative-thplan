/**
 * Datos de entrada del CRUD de tipos de ejercicio.
 *
 * El id no se acepta: lo genera la capa de acciones al crear y solo se usa
 * para leer, editar o borrar.
 */

/** Datos para crear un tipo de ejercicio. */
export type CreateExerciseTypeInput = {
  name: string;
  /** Si el tipo incluye descanso tras cada serie. Por defecto false. */
  hasBreak?: boolean | null;
  /** Plantilla de presentación con placeholders (`{work}`, `{pace}`...). Opcional. */
  displayTemplate?: string | null;
};

/**
 * Datos editables de un tipo de ejercicio.
 *
 * Todos los campos son opcionales: los que no llegan se conservan tal como
 * estaban en la base de datos.
 */
export type UpdateExerciseTypeInput = {
  name?: string | null;
  hasBreak?: boolean | null;
  displayTemplate?: string | null;
};
