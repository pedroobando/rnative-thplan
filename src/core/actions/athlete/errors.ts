/**
 * Errores de la capa de acciones del atleta. Las hooks los capturan con
 * `instanceof` para decidir qué mensaje mostrar.
 */

/** No existe ningún atleta registrado en el dispositivo. */
export class AthleteNotFoundError extends Error {
  constructor() {
    super('No hay ningún atleta registrado.');
    this.name = 'AthleteNotFoundError';
    // Necesario al extender Error en algunos entornos: sin esto `instanceof` puede fallar.
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** Ya existe un atleta: la app es de un solo perfil. */
export class AthleteAlreadyExistsError extends Error {
  constructor() {
    super('Ya existe un atleta registrado en este dispositivo.');
    this.name = 'AthleteAlreadyExistsError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Email o contraseña incorrectos. El mensaje es genérico a propósito: no debe
 * revelar si el email existe.
 */
export class InvalidCredentialsError extends Error {
  constructor() {
    super('Email o contraseña incorrectos.');
    this.name = 'InvalidCredentialsError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** Campos del formulario de atleta que pueden fallar la validación. */
export type AthleteField =
  | 'fullName'
  | 'email'
  | 'phone'
  | 'password'
  | 'birthDate'
  | 'sex'
  | 'heightCm'
  | 'weightKg'
  | 'goal'
  | 'avatarUri'
  | 'notes';

/** Un dato no supera la validación. `field` permite marcar el campo concreto. */
export class AthleteValidationError extends Error {
  readonly field: AthleteField;

  constructor(field: AthleteField, message: string) {
    super(message);
    this.name = 'AthleteValidationError';
    this.field = field;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
