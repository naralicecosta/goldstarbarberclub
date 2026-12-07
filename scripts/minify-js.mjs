import { build } from 'esbuild';
import { readFileSync, writeFileSync, existsSync } from 'fs';

const files = ['dist/js/main.js', 'dist/js/navalha3d.js'];

for (const file of files) {
  if (!existsSync(file)) { console.error(`Arquivo não encontrado: ${file}`); process.exit(1); }
  const result = await build({ entryPoints: [file], bundle: false, minify: true, write: false, logLevel: 'error' });
  const minified = result.outputFiles[0].text;
  writeFileSync(file, minified);
  const orig = readFileSync(file).length;
  console.log(`✓ ${file}: ${Math.round(orig / 1024)} KB → ${Math.round(minified.length / 1024)} KB`);
}
