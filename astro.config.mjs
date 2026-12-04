// @ts-check
import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';
import { generateCfHeaders } from './scripts/generate-cf-headers.mjs';
import { SITE_ORIGIN } from './src/config/origin.mjs';

const env = loadEnv(process.env.NODE_ENV || 'production', process.cwd(), 'PUBLIC_');
const indexable = (process.env.PUBLIC_INDEXABLE ?? env.PUBLIC_INDEXABLE) === 'true';
export default defineConfig({
  site: SITE_ORIGIN,
  output: 'static',
  trailingSlash: 'always',
  compressHTML: true,
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [{
    name: 'sgs-cloudflare-static',
    hooks: { 'astro:build:done': ({ dir }) => generateCfHeaders(fileURLToPath(dir), indexable) },
  }],
});
