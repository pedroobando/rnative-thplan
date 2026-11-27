/*
 * Migraciones de arranque. El hook vive en core/db porque necesita la conexión;
 * se re-exporta aquí para que la capa de presentación no importe core/db.
 */
export { useDatabaseMigrations } from '@/core/db/use-migrations';
