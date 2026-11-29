import { expoDatabase } from '@/core/db/connections/client';
import { SEED_IDS, SEED_SQL } from '@/core/db/seed';
import { tryCatchSync } from '@/utils';

/** Lista SQL de ids entre comillas simples. Los ids son constantes internas, no input de usuario. */
const toSqlIdList = (ids: readonly string[]): string => ids.map((id) => `'${id}'`).join(', ');

/**
 * Borra las filas seed-* existentes. Las semanas se borran primero: su
 * `ON DELETE CASCADE` elimina los días y bloques. Después se borran los tipos
 * de ejercicio seed; si algún bloque no seed los referencia, el DELETE falla
 * (`ON DELETE RESTRICT`) y la transacción completa se revierte.
 */
export const SEED_RESET_SQL = `
DELETE FROM weeks WHERE id IN (${toSqlIdList(SEED_IDS.weeks)});
DELETE FROM exercise_types WHERE id IN (${toSqlIdList(SEED_IDS.exerciseTypes)});
`;

/**
 * Reemplaza el plan de ejemplo (Semanas 2 y 3) en la base de datos.
 *
 * Dentro de una transacción borra las filas `seed-*` y vuelve a insertarlas.
 * Las ediciones del usuario sobre esas filas se pierden; las filas que no son
 * seed no se tocan. Si algo falla, hace ROLLBACK y relanza el error.
 *
 * Solo la usa el hook de desarrollo; la app real no debe meter datos de
 * ejemplo por su cuenta.
 */
export const seedExamplePlan = (): void => {
  const [, error] = tryCatchSync(() => {
    expoDatabase.execSync(`BEGIN;\n${SEED_RESET_SQL}\n${SEED_SQL}\nCOMMIT;`);
  });

  if (error) {
    // Si el fallo ocurrió antes del COMMIT, la transacción sigue abierta.
    tryCatchSync(() => {
      expoDatabase.execSync('ROLLBACK;');
    });
    throw error;
  }
};

/**
 * Indica si la base de datos ya tiene semanas cargadas.
 *
 * Sirve para que la UI de desarrollo no parezca un botón inútil cuando los
 * datos de ejemplo ya están cargados.
 */
export const hasSeededPlan = (): boolean => {
  const row = expoDatabase.getFirstSync<{ count: number }>('SELECT COUNT(*) AS count FROM weeks');

  return (row?.count ?? 0) > 0;
};
