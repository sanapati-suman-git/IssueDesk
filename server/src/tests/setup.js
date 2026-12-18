import { loadTestEnvironment } from '../config/env.js';
import { connectDatabase, closeDatabase } from '../config/database.js';

export async function openIsolatedTestDatabase() {
  const config = loadTestEnvironment();
  await connectDatabase(config);
  return config;
}

export async function closeIsolatedTestDatabase() {
  await closeDatabase();
}
