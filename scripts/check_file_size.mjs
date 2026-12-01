import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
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

function limitFor(relative) {
  if (relative.includes('/__tests__/') || /\.(test|spec)\.ts$/.test(relative)) return null;
  if (relative.startsWith('src/shared/')) return 120;
  if (/\/application\/[^/]+_application\.ts$/.test(relative)) return 180;
  if (/\/infra\/[^/]+_repository\.ts$/.test(relative)) return 220;
  if (/\/infra\/[^/]+_gateway\.ts$/.test(relative)) return 220;
  if (/\/infra\/[^/]+_convertor\.ts$/.test(relative)) return 120;
  if (/\/infra\/workers\/[^/]+_projector\.ts$/.test(relative)) return 180;
  if (/\/infra\/workers\/projections\/[^/]+_projection\.ts$/.test(relative)) return 180;
  if (/\/presentation\/[^/]+_controller\.ts$/.test(relative)) return 160;
  return 240;
}

for (const file of walk(path.join(root, 'src'))) {
  const relative = path.relative(root, file).split(path.sep).join('/');
  const limit = limitFor(relative);
  if (limit === null) continue;
  const lines = fs.readFileSync(file, 'utf8').split('\n').length;
  if (lines > limit) violations.push(`${relative}: ${lines} 行，超过 ${limit} 行限制`);
}

if (violations.length > 0) {
  console.error(violations.join('\n'));
  console.error('\n请按职责拆分文件；阈值见 scripts/check_file_size.mjs。');
  process.exit(1);
}
console.log('file size ok');
