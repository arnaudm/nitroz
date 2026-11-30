import { dbs } from '@igojs/db';

type Db = { query: (sql: string, params?: unknown[]) => Promise<unknown[]> };

// Une requête SQL brute, pour les agrégats que les modèles ne savent pas faire
export const sql = async <T>(query: string, params: unknown[] = []) =>
  (await (dbs as unknown as { main: Db }).main.query(query, params)) as T[];
