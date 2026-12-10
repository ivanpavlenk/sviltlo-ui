import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { defineConfig } from 'orval';

const installed = resolve(
  'node_modules/@ivanpavlenk/svitlo-api-contract/openapi.json',
);
const sibling = resolve(
  '../svitlo-odesa-api/packages/svitlo-api-contract/openapi.json',
);

const target =
  process.env.API_CONTRACT_PATH ??
  (existsSync(installed) ? installed : sibling);

const input = { target };

export default defineConfig({
  client: {
    input,
    output: {
      target: './src/shared/api/contract/generated/client.ts',
      client: 'axios',
      override: {
        mutator: {
          path: './src/shared/api/contract/mutator.ts',
          name: 'apiMutator',
        },
      },
    },
  },
  schemas: {
    input,
    output: {
      target: './src/shared/api/contract/generated/schemas.ts',
      client: 'zod',
      override: {
        zod: {
          strict: {
            response: false,
          },
        },
      },
    },
  },
});
