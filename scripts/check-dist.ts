// Post-build guard. Fails the build if the output breaks a hard rule from docs/PROJECT_PROMPT.md.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditHtml } from '../src/lib/forbidden';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const strict = process.env['STRICT'] === '1';

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return htmlFiles(full);
    return full.endsWith('.html') ? [full] : [];
  });
}

const files = htmlFiles(dist);
const problems = files.flatMap((file) =>
  auditHtml(readFileSync(file, 'utf8'), { strict }).map((p) => `${file}: ${p}`),
);

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`check-dist: ${String(files.length)} page(s) passed${strict ? ' (strict)' : ''}.`);
