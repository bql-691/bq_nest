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
    else if (entry.name === 'zh_cn.ts') out.push(full);
  }
  return out;
}

function keysOf(file) {
  const text = fs.readFileSync(file, 'utf8');
  return new Set(
    [...text.matchAll(/^\s*([A-Za-z0-9_]+):/gm)].map((match) => match[1]).filter(Boolean),
  );
}

function relativeOf(file) {
  return path.relative(root, file).split(path.sep).join('/');
}

for (const zhFile of walk(path.join(root, 'src'))) {
  const enFile = path.join(path.dirname(zhFile), 'en_us.ts');
  if (!fs.existsSync(enFile)) {
    violations.push(`${relativeOf(enFile)}: 缺少英文文案`);
    continue;
  }
  const zh = keysOf(zhFile);
  const en = keysOf(enFile);
  for (const key of zh) {
    if (!en.has(key)) violations.push(`${relativeOf(enFile)}: 缺少 key ${key}`);
  }
  for (const key of en) {
    if (!zh.has(key)) violations.push(`${relativeOf(zhFile)}: 缺少 key ${key}`);
  }
}

if (violations.length > 0) {
  console.error(violations.join('\n'));
  process.exit(1);
}

console.log('i18n ok (zh/en keys aligned)');
