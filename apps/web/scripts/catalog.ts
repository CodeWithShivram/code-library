import process from 'node:process';
import { getCatalogStats, loadCatalog } from '../src/lib/catalog.server.ts';

try {
  const catalog = await loadCatalog(new URL('../../../content/', import.meta.url));
  if (process.argv[2] === 'stats') {
    const stats = getCatalogStats(catalog);
    console.table(stats);
  } else {
    console.log('Content validation passed.');
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
