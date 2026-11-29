import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';

import { db } from '@/core/db/connections/client';
import migrations from '@/core/db/migrations/migrations';

/**
 * Aplica las migraciones al arrancar. La raíz de la app la usa para esperar a
 * que las tablas existan antes de montar cualquier pantalla que lea datos.
 *
 * Vive en hooks/ (y no en core/) porque es el único punto que une la conexión
 * con React: las pantallas solo consumen este hook.
 */
export const useDatabaseMigrations = () => useMigrations(db, migrations);
