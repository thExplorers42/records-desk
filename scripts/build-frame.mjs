#!/usr/bin/env node
// Bundle the Today page's shared-search map (app/src/frame/flow.js) into app/static/flow/flow.js, the static resource
// UI Kit's <Frame> loads. Run after changing it, then commit the output: `npm --prefix scripts/preview install` once,
// then `node scripts/build-frame.mjs`.
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
execFileSync(path.join(ROOT, 'scripts/preview/node_modules/.bin/esbuild'), [
  path.join(ROOT, 'app/src/frame/flow.js'), '--bundle', '--minify', '--format=iife', '--platform=browser', '--target=es2020',
  '--define:process.env.NODE_ENV="production"', `--outfile=${path.join(ROOT, 'app/static/flow/flow.js')}`,
], { stdio: 'inherit' });
