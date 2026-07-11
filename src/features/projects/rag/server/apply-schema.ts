import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { loadEnvConfig } from '@next/env';

import { getPool } from './database';

async function main() {
  loadEnvConfig(process.cwd());
  const schemaPath = path.join(
    process.cwd(),
    'src/features/projects/rag/content/supabase-schema.sql',
  );
  const schema = await readFile(schemaPath, 'utf8');
  const pool = getPool();
  await pool.query(schema);
  await pool.end();
  console.log('RAG database schema applied.');
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
