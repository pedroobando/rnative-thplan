/**
 * Mensaje que se muestra al usuario cuando el error no es de dominio.
 *
 * Los errores de dominio (validación, credenciales, atleta inexistente...) têm
 * su propio mensaje, pensado para la persona. Cualquier otro error es
 * interno (SQLite, un módulo nativo que falla...) y su texto puede contener
 * detalles de implementación que no deben mostrarse tal cual.
 */
export const GENERIC_ERROR_MESSAGE = 'No se pudo completar la operación. Inténtalo de nuevo.';

/**
 * Mensaje único para "no hay atleta" y "credenciales incorrectas": así la UI
 * no revela qué parte falló.
 */
export const LOGIN_ERROR_MESSAGE = 'Email o contraseña incorrectos.';
