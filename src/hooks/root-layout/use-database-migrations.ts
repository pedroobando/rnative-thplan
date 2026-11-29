import { useDatabaseMigrations as useMigrations } from '@/core/actions';

/**
 * Aplica las migraciones al arrancar. La raíz de la app la usa para esperar a
 * que las tablas existan antes de montar cualquier pantalla que lea datos.
 */
export function useDatabaseMigrations() {
  return useMigrations();
}
