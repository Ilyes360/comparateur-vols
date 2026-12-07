import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createAccountService, ensureDemoAccounts } from './accounts.mjs';
import { createApiServer } from './app.mjs';
import { amadeusConfigured, amadeusSource } from './amadeus.mjs';
import { loadEnvFile } from './env.mjs';
import { validateSearch } from '../shared/contract.mjs';

loadEnvFile();

const port = Number(process.env.PORT ?? 8787);
const file = join(dirname(fileURLToPath(import.meta.url)), 'data', 'accounts.json');
const service = createAccountService({ file });
ensureDemoAccounts(service, validateSearch);

const server = createApiServer({ service });

server.listen(port, '0.0.0.0', () => {
  const mode = amadeusConfigured() ? amadeusSource() : 'demonstration';
  console.log(`API vols sur http://localhost:${port} (${mode})`);
});
