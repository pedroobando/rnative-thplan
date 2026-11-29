import { expoDatabase } from '@/core/db/connections/client';
import { SEED_SQL } from '@/core/db/seed';

/**
 * Carga el plan de ejemplo (Semanas 2 y 3) en la base de datos.
 *
 * Es idempotente: los ids son estables y los `INSERT` son `OR IGNORE`, así
 * que se puede llamar tantas veces como haga falta sin duplicar filas.
 *
 * Solo la usa el hook de desarrollo; la app real no debe meter datos de
 * ejemplo por su cuenta.
 */
export const seedExamplePlan = (): void => {
  expoDatabase.execSync(SEED_SQL);
};

/**
 * Indica si la base de datos ya tiene semanas cargadas.
 *
 * Sirve para que la UI de desarrollo no parezca un botón inútil cuando los
 * datos de ejemplo ya están cargados.
 */
export const hasSeededPlan = (): boolean => {
  const row = expoDatabase.getFirstSync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM weeks',
  );

  return (row?.count ?? 0) > 0;
};
