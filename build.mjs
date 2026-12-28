// npm run build: bündelt Firebase zu cloud.js und schreibt sw.js mit neuer Versionsnummer
import{build}from'esbuild';import{readFileSync as r,writeFileSync as w}from'fs';import{createHash}from'crypto';
await build({entryPoints:['src/cloud.js'],bundle:true,minify:true,format:'iife',target:'es2020',outfile:'cloud.js',legalComments:'none'});
await build({entryPoints:['src/scanner.js'],bundle:true,minify:true,format:'iife',target:'es2020',outfile:'scanner.js',legalComments:'none'});
const files=['index.html','foods.js','recipes.js','core.js','art.js','app.js','alltag.js','tagebuch.js','statistik.js','config.js','cloud.js','scanner.js','vendor/zxing_reader.wasm','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple.png','fonts/figtree-latin-wght-normal.woff2','fonts/figtree-latin-ext-wght-normal.woff2','fonts/gabarito-latin-wght-normal.woff2','fonts/gabarito-latin-ext-wght-normal.woff2'];
const h=createHash('sha256');files.forEach(f=>h.update(r(f)));const src=r('src/sw.js','utf8');h.update(src);
w('sw.js',src.replace('__VERSION__',h.digest('hex').slice(0,12)).replace('__FILES__',JSON.stringify(['./',...files])));
