import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const baselinePath = path.join(root, 'scripts', 'architecture-baseline.json');
const writeBaseline = process.argv.includes('--write-baseline');
const violations = [];

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'generated') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.d.ts')) out.push(full);
  }
  return out;
}

function relativeOf(file) {
  return path.relative(root, file).split(path.sep).join('/');
}

function importsOf(text) {
  const specs = [
    ...text.matchAll(/(?:from\s*|import\s*\(\s*)['"]([^'"]+)['"]/g),
    ...text.matchAll(/import\s+['"]([^'"]+)['"]/g),
  ];
  return specs.map((match) => match[1]);
}

function layerOf(relative) {
  const parts = relative.split('/');
  if (parts[0] !== 'src' || parts[1] !== 'features') return '';
  return parts[3] ?? '';
}

function featureOf(relative) {
  const match = /^src\/features\/([^/]+)\//.exec(relative);
  return match ? match[1] : '';
}

function add(file, rule) {
  violations.push({ file, rule });
}

for (const file of walk(path.join(root, 'src'))) {
  const relative = relativeOf(file);
  if (relative.includes('/__tests__/')) continue;

  const text = fs.readFileSync(file, 'utf8');
  const imports = importsOf(text);
  const layer = layerOf(relative);
  const feature = featureOf(relative);

  if (layer === 'domain') {
    for (const spec of imports) {
      if (
        spec.startsWith('@nestjs/') ||
        spec.startsWith('@prisma/') ||
        spec === 'reflect-metadata' ||
        spec === 'class-validator' ||
        spec === 'class-transformer' ||
        spec === 'zod' ||
        spec === '@node-rs/argon2' ||
        spec === 'express' ||
        spec === 'bcrypt' ||
        spec === 'jsonwebtoken'
      ) {
        add(relative, `domain-forbidden-import:${spec}`);
      }
      if (spec.includes('/infra/')) add(relative, `domain-forbidden-import:${spec}`);
      const other = /\/features\/([^/]+)\//.exec(spec);
      if (other && other[1] !== feature) add(relative, `domain-cross-feature:${spec}`);
      if (spec.includes('/app/')) add(relative, `domain-forbidden-import:${spec}`);
      if (spec.includes('/generated/') || spec.startsWith('@prisma/')) {
        add(relative, `domain-forbidden-import:${spec}`);
      }
    }
  }

  if (layer === 'application') {
    for (const spec of imports) {
      if (
        spec.startsWith('@prisma/') ||
        spec === 'class-validator' ||
        spec === 'class-transformer' ||
        spec === 'zod' ||
        spec === '@node-rs/argon2' ||
        spec === 'express'
      ) {
        add(relative, `application-forbidden-import:${spec}`);
      }
      if (spec.includes('/infra/')) add(relative, `application-forbidden-import:${spec}`);
      if (spec.includes('/app/') || spec.includes('/presentation/')) {
        add(relative, `application-forbidden-import:${spec}`);
      }
      const other = /\/features\/([^/]+)\//.exec(spec);
      if (other && other[1] !== feature) add(relative, `application-cross-feature:${spec}`);
    }
    const common = /import\s*\{([^}]+)\}\s*from\s*['"]@nestjs\/common['"]/.exec(text);
    if (common) {
      const names = common[1]
        .split(',')
        .map((name) => name.replace(/^type\s+/, '').trim())
        .filter(Boolean);
      for (const name of names) {
        if (name !== 'Injectable') add(relative, `application-nest-import:${name}`);
      }
    }
  }

  if (layer === 'presentation') {
    for (const spec of imports) {
      if (spec.includes('/infra/')) add(relative, `presentation-forbidden-import:${spec}`);
      const other = /\/features\/([^/]+)\//.exec(spec);
      if (other && other[1] !== feature) add(relative, `presentation-cross-feature:${spec}`);
    }
    if (/@Body\([^)]*\)\s*\w+\s*:\s*unknown/.test(text)) {
      add(relative, 'presentation-unknown-body');
    }
  }

  if (relative.startsWith('src/app/') && relative !== 'src/app/app_module.ts') {
    for (const spec of imports) {
      if (/\/features\/[^/]+\//.test(spec)) add(relative, `app-feature:${spec}`);
    }
  }

  if (relative.startsWith('src/infra/')) {
    for (const spec of imports) {
      if (spec.includes('/app/') || spec.includes('/features/')) {
        add(relative, `infra-forbidden-import:${spec}`);
      }
    }
  }

  if (layer === 'infra') {
    for (const spec of imports) {
      if (spec.includes('/application/') || spec.includes('/presentation/')) {
        add(relative, `infra-forbidden-import:${spec}`);
      }
      const other = /\/features\/([^/]+)\//.exec(spec);
      if (other && other[1] !== feature) add(relative, `infra-cross-feature:${spec}`);
    }
  }

  if (relative.startsWith('src/shared/')) {
    for (const spec of imports) {
      if (spec.includes('/app/') || spec.includes('/features/') || spec.includes('/infra/')) {
        add(relative, `shared-forbidden-import:${spec}`);
      }
    }
  }

  if (!relative.endsWith('shared/domain/app_error.ts') && /\bnew AppError\(\s*\d/.test(text)) {
    add(relative, 'app-error-http-status');
  }

  if (relative.endsWith('_module.ts') && /exports:\s*\[[^\]]*I[A-Za-z0-9]*Repository/.test(text)) {
    add(relative, 'module-exports-repository');
  }
}

const baseline = fs.existsSync(baselinePath)
  ? new Set(JSON.parse(fs.readFileSync(baselinePath, 'utf8')))
  : new Set();

const current = violations.map(({ file, rule }) => `${file}|${rule}`);
const remaining = [...new Set(current)].filter((key) => !baseline.has(key));

if (writeBaseline) {
  fs.writeFileSync(baselinePath, `${JSON.stringify([...new Set(current)].sort(), null, 2)}\n`);
  console.log(`architecture baseline written (${new Set(current).size} items)`);
  process.exit(0);
}

if (remaining.length > 0) {
  console.error(remaining.join('\n'));
  process.exit(1);
}

console.log(`architecture ok (${baseline.size} baseline items)`);
