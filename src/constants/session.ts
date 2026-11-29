/**
 * Configuración de la sesión persistente del atleta.
 *
 * La sesión no es una credencial (el token solo marca "había sesión abierta"),
 * pero sí conviene que caduque: así el dispositivo no mantiene la sesión
 * abierta indefinidamente y el usuario confirma su contraseña de vez en cuando.
 */

/** Duración de la sesión, en días. */
export const SESSION_TTL_DAYS = 7;

/** Duración de la sesión en milisegundos. */
export const SESSION_TTL_MS = SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;
