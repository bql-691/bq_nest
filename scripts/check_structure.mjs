import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const violations = [];

const fixedDirs = new Set([
  'src/app',
  'src/app/auth',
  'src/app/auth/__tests__',
  'src/app/bootstrap',
  'src/app/context',
  'src/app/config',
  'src/app/health',
  'src/app/http',
  'src/app/http/__tests__',
  'src/app/i18n',
  'src/app/i18n/__tests__',
  'src/app/i18n/locales',
  'src/app/__tests__',
  'src/infra',
  'src/infra/cache',
  'src/infra/cache/__tests__',
  'src/infra/events',
  'src/infra/prisma',
  'src/shared',
  'src/shared/contracts',
  'src/shared/domain',
  'src/shared/ports',
  'src/shared/utils',
  'src/shared/values',
  'src/features',
]);

const featureSubdirs = new Set([
  'domain',
  'domain/entities',
  'domain/values',
  'domain/enums',
  'domain/events',
  'domain/services',
  'domain/services/calculators',
  'domain/services/policies',
  'domain/services/specifications',
  'domain/services/factories',
  'domain/i_infra',
  'domain/i_infra/repositories',
  'domain/i_infra/gateways',
  'domain/i_infra/ports',
  'domain/i_infra/workers',
  'domain/i_infra/telemetry',
  'domain/__tests__',
  'application',
  'application/commands',
  'application/queries',
  'application/read_models',
  'application/results',
  'application/__tests__',
  'infra',
  'infra/persistence',
  'infra/acl',
  'infra/acl/parsers',
  'infra/acl/formatters',
  'infra/workers',
  'infra/workers/projections',
  'infra/ports',
  'infra/telemetry',
  'infra/crypto',
  'infra/auth',
  'infra/__tests__',
  'presentation',
  'presentation/dto',
  'presentation/parsers',
  'presentation/formatters',
  'presentation/__tests__',
  'i18n',
  'i18n/locales',
  '__tests__',
]);

function relativeOf(target) {
  return path.relative(root, target).split(path.sep).join('/');
}

function allowedDir(relative) {
  if (fixedDirs.has(relative)) return true;
  const match = /^src\/features\/([^/]+)(?:\/(.+))?$/.exec(relative);
  if (!match) return false;
  const rest = match[2] ?? '';
  if (rest === '') return true;
  if (featureSubdirs.has(rest)) return true;
  return /^domain\/services\/(calculators|policies|specifications|factories)\/[^/]+$/.test(rest);
}

function allowedFile(relative) {
  if (relative.startsWith('src/generated/')) return true;
  if (/^src\/(main)\.ts$/.test(relative)) return true;
  if (relative === 'src/app/app_module.ts') return true;
  if (/^src\/app\/[^/]+\/.+\.ts$/.test(relative)) return true;
  if (relative === 'src/infra/infra_module.ts') return true;
  if (/^src\/infra\/[^/]+\/.+\.ts$/.test(relative)) return true;
  if (/^src\/shared\/[^/]+\/.+\.ts$/.test(relative)) return true;
  if (/^src\/features\/[^/]+\/[^/]+_module\.ts$/.test(relative)) return true;
  if (
    /^src\/features\/[^/]+\/(domain|application|infra|presentation|i18n)\/.+\.ts$/.test(relative)
  ) {
    return true;
  }
  if (/^src\/features\/[^/]+\/__tests__\/.+\.test\.ts$/.test(relative)) return true;
  return false;
}

function walkDirs(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'generated') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(full);
      walkDirs(full, out);
    }
  }
  return out;
}

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'generated') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

for (const dir of walkDirs(path.join(root, 'src'))) {
  const relative = relativeOf(dir);
  if (!allowedDir(relative)) violations.push(`${relative}: 不允许的目录`);
}

for (const file of walkFiles(path.join(root, 'src'))) {
  const relative = relativeOf(file);
  if (relative.startsWith('src/generated/')) continue;
  if (relative.split('/').some((part) => part.startsWith('.'))) continue;
  if (!allowedFile(relative)) violations.push(`${relative}: 不允许的文件`);
  if (relative.endsWith('.spec.ts')) violations.push(`${relative}: 单测改用 __tests__/*.test.ts`);
  if (relative.endsWith('.test.ts') && !relative.includes('/__tests__/')) {
    violations.push(`${relative}: 单测必须放在 __tests__/`);
  }
}

for (const forbidden of [
  'src/app/domain',
  'src/features/project/domain/repositories',
  'src/features/security/domain/repositories',
  'src/shared/components',
]) {
  if (fs.existsSync(path.join(root, forbidden))) {
    violations.push(`${forbidden}: 不允许的旧目录`);
  }
}

if (violations.length > 0) {
  console.error(violations.join('\n'));
  process.exit(1);
}

console.log('structure ok (bq_react layout with Nest server exceptions)');
