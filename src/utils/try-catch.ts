type SuccessResult<T> = readonly [T, null];

type ErrorResult<E = Error> = readonly [null, E];

type Result<T, E = Error> = SuccessResult<T> | ErrorResult<E>;

/** Envuelve una promesa y devuelve `[data, null]` o `[null, error]`. Nunca lanza. */
export const tryCatch = async <T, E = Error>(promise: Promise<T>): Promise<Result<T, E>> => {
  try {
    const data = await promise;
    return [data, null] as const;
  } catch (error) {
    return [null, error as E] as const;
  }
};

/**
 * Versión síncrona de `tryCatch` para funciones que no devuelven promesa
 * (SQLite, SecureStore síncrono, validaciones...). Devuelve `[data, null]` o
 * `[null, error]`. Nunca lanza.
 */
export const tryCatchSync = <T, E = Error>(fn: () => T): Result<T, E> => {
  try {
    const data = fn();
    return [data, null] as const;
  } catch (error) {
    return [null, error as E] as const;
  }
};
