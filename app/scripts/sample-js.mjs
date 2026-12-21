// Writes the sample JSON files as ES modules so the Forge bundler and Node load them the same way.
// Run after data/scripts/20_make_sample_set.py:  npm run sample
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('../src/sample/', import.meta.url);
for (const name of ['requests', 'reading-room']) {
  const data = JSON.parse(readFileSync(new URL(`${name}.json`, here), 'utf8'));
  writeFileSync(new URL(`${name}.js`, here), `// Generated from ${name}.json by scripts/sample-js.mjs. Do not edit.\nexport default ${JSON.stringify(data, null, 1)};\n`);
  console.log(`${name}.js written`);
}
