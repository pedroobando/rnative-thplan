/**
 * Errores de dominio del CRUD de tipos de ejercicio.
 * Las hooks los distinguen con `instanceof` para decidir qué mensaje mostrar.
 */

/** No existe un tipo de ejercicio con ese id. */
export class ExerciseTypeNotFoundError extends Error {
  constructor() {
    super('No existe ese tipo de ejercicio.');
    this.name = 'ExerciseTypeNotFoundError';
    // Necesario al extender Error en algunos entornos: sin esto `instanceof` puede fallar.
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** Ya existe otro tipo de ejercicio con ese nombre. */
export class ExerciseTypeNameAlreadyExistsError extends Error {
  constructor() {
    super('Ya existe un tipo de ejercicio con ese nombre.');
    this.name = 'ExerciseTypeNameAlreadyExistsError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * El tipo de ejercicio está en uso por algún bloque de entrenamiento:
 * no se puede borrar (la FK de `workout_blocks` es `ON DELETE RESTRICT`).
 */
export class ExerciseTypeInUseError extends Error {
  constructor() {
    super('Este tipo de ejercicio está en uso en algún entrenamiento y no se puede eliminar.');
    this.name = 'ExerciseTypeInUseError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** Campos del tipo de ejercicio que pueden fallar la validación. */
export type ExerciseTypeField = 'name' | 'hasBreak' | 'displayTemplate';

/** Un dato del tipo de ejercicio no supera la validación. */
export class ExerciseTypeValidationError extends Error {
  readonly field: ExerciseTypeField;

  constructor(field: ExerciseTypeField, message: string) {
    super(message);
    this.name = 'ExerciseTypeValidationError';
    this.field = field;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
