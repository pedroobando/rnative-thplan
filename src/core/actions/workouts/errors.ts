/**
 * Errores de dominio del CRUD de días y bloques de entrenamiento.
 * Las hooks los distinguen con `instanceof` para decidir qué mensaje mostrar.
 */

/** No existe un día de entrenamiento con ese id. */
export class WorkoutDayNotFoundError extends Error {
  constructor() {
    super('No existe ese día de entrenamiento.');
    this.name = 'WorkoutDayNotFoundError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** No existe un bloque de entrenamiento con ese id. */
export class WorkoutBlockNotFoundError extends Error {
  constructor() {
    super('No existe ese bloque de entrenamiento.');
    this.name = 'WorkoutBlockNotFoundError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * La semana ya tiene un día para ese `dayOfWeek`.
 * El modelo es una sesión por día de la semana, así que dos días con el mismo
 * `dayOfWeek` dentro de la misma semana serían un duplicado.
 */
export class WorkoutDayAlreadyExistsError extends Error {
  constructor() {
    super('Esa semana ya tiene un día para ese día de la semana.');
    this.name = 'WorkoutDayAlreadyExistsError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** Campos del día o del bloque que pueden fallar la validación. */
export type WorkoutField =
  | 'weekId'
  | 'workoutDayId'
  | 'dayOfWeek'
  | 'workoutDate'
  | 'dayType'
  | 'title'
  | 'stepOrder'
  | 'exerciseTypeId'
  | 'repetitions'
  | 'workValue'
  | 'workUnit'
  | 'targetPaceOrTime'
  | 'restValue'
  | 'restUnit'
  | 'notes';

/** Un dato del día o del bloque no supera la validación. */
export class WorkoutValidationError extends Error {
  readonly field: WorkoutField;

  constructor(field: WorkoutField, message: string) {
    super(message);
    this.name = 'WorkoutValidationError';
    this.field = field;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
