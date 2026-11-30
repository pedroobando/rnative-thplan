/**
 * Errores de dominio del CRUD de semanas (microciclos).
 * Las hooks los distinguen con `instanceof` para decidir qué mensaje mostrar.
 */

/** No existe una semana con ese id. */
export class WeekNotFoundError extends Error {
  constructor() {
    super('No existe esa semana.');
    this.name = 'WeekNotFoundError';
    // Necesario al extender Error en algunos entornos: sin esto `instanceof` puede fallar.
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** Campos de la semana que pueden fallar la validación. */
export type WeekField = 'name' | 'note' | 'startDate' | 'endDate';

/** Un dato de la semana no supera la validación. */
export class WeekValidationError extends Error {
  readonly field: WeekField;

  constructor(field: WeekField, message: string) {
    super(message);
    this.name = 'WeekValidationError';
    this.field = field;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
