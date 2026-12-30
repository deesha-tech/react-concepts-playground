// Bundle-size budget check. Reads Vite's build manifest, adds up the JavaScript a visitor downloads
// on the FIRST load (the entry chunk plus everything it imports statically), and fails above the budget.
// Chunks behind import() are listed separately: they don't count, because they load later, on demand.
//
//   node scripts/check-budget.mjs dist            check the Pattern build (npm run build runs this)
//   node scripts/check-budget.mjs dist-trap       check the Trap build (it fails, on purpose)
//
// In CI, a failing check fails the job, so a change that bloats the first load can't be merged unnoticed.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';

/** First-load JavaScript, gzipped, in kB. Set just above today's size so any real growth trips it. */
export const BUDGET_KB = 120;

const kb = (bytes) => Math.round(bytes / 10) / 100;          // kB = 1000 bytes, like Vite reports

export function measure(dir) {
  const file = path.join(dir, '.vite', 'manifest.json');
  if (!fs.existsSync(file)) throw new Error(`No manifest at ${file}. Run the build first (manifest: true in vite.config.ts).`);
  const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
  const entry = Object.keys(manifest).find((k) => manifest[k].isEntry);

  const size = (f) => {
    const buf = fs.readFileSync(path.join(dir, f));
    return { raw: buf.length, gzip: zlib.gzipSync(buf, { level: 9 }).length };
  };
  /** A chunk and everything it imports statically, minus what's already loaded. */
  const closure = (key, loaded) => {
    const out = [];
    const walk = (k) => {
      if (loaded.has(k)) return;
      loaded.add(k);
      out.push(k);
      for (const i of manifest[k].imports ?? []) walk(i);
    };
    walk(key);
    return out;
  };

  const loaded = new Set();
  const first = closure(entry, loaded);
  const chunk = (k) => ({ name: manifest[k].name ?? k, file: manifest[k].file, ...size(manifest[k].file) });
  const firstChunks = first.map(chunk);
  const lazy = [...new Set(first.flatMap((k) => manifest[k].dynamicImports ?? []))]
    .map((k) => ({ src: k, chunks: closure(k, new Set(loaded)).map(chunk) }));

  const sum = (list, key) => list.reduce((s, c) => s + c[key], 0);
  return {
    firstLoad: { raw: kb(sum(firstChunks, 'raw')), gzip: kb(sum(firstChunks, 'gzip')), chunks: firstChunks.map((c) => ({ ...c, raw: kb(c.raw), gzip: kb(c.gzip) })) },
    lazy: lazy.map((l) => ({ src: l.src, raw: kb(sum(l.chunks, 'raw')), gzip: kb(sum(l.chunks, 'gzip')) })),
  };
}

// ── Command line ────────────────────────────────────────────────────────────────────────────────────
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = process.argv[2] ?? 'dist';
  const m = measure(dir);
  console.log(`\nFirst-load JavaScript (${dir}):`);
  for (const c of m.firstLoad.chunks) console.log(`  ${c.file.padEnd(36)} ${String(c.raw).padStart(8)} kB   gzip ${String(c.gzip).padStart(7)} kB`);
  console.log(`  ${'total'.padEnd(36)} ${String(m.firstLoad.raw).padStart(8)} kB   gzip ${String(m.firstLoad.gzip).padStart(7)} kB`);
  for (const l of m.lazy) console.log(`  later, on demand: ${l.src} → ${l.raw} kB (gzip ${l.gzip} kB)`);
  if (m.firstLoad.gzip > BUDGET_KB) {
    console.error(`\n✗ Budget exceeded: ${m.firstLoad.gzip} kB gzip > ${BUDGET_KB} kB. Something heavy joined the first load.`);
    process.exit(1);
  }
  console.log(`\n✓ Within budget: ${m.firstLoad.gzip} kB gzip ≤ ${BUDGET_KB} kB.`);
}
