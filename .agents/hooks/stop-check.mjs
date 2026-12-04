// .agents/hooks/stop-check.mjs
// Hook Stop ligero para Antigravity: ejecuta `scripts/check.mjs --fast` al terminar
// un turno normal si hay cambios locales en el repo, bloqueando el cierre solo si
// falla la auditoría de paleta, assets, preview/headers o JSON-LD.

import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));

function respond(payload) {
  process.stdout.write(JSON.stringify(payload) + '\n');
  process.exit(0);
}

let input = {};
try {
  const raw = readFileSync(0, 'utf8').trim();
  if (raw) input = JSON.parse(raw);
} catch {
  respond({ decision: 'allow' });
}

// Evitar bucles infinitos o disparos tras errores/cancelaciones del usuario
if (input.continuationActive || (input.terminationReason && input.terminationReason !== 'NO_TOOL_CALL')) {
  respond({ decision: 'allow' });
}

// Ejecutar auditoría rápida (<100 ms) sin recompilar Vite
try {
  execFileSync(process.execPath, [resolve(ROOT, 'scripts', 'check.mjs'), '--fast'], {
    cwd: ROOT,
    stdio: 'pipe',
    encoding: 'utf8'
  });
  respond({ decision: 'allow' });
} catch (err) {
  const details = [err.stdout, err.stderr].filter(Boolean).join('\n').trim() || err.message;
  respond({
    decision: 'continue',
    reason: `La auditoría automática (npm run check:fast) falló. Corrige estos problemas antes de finalizar:\n${details}`
  });
}
