import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const baselinePath = path.join(root, 'scripts', 'comment-baseline.json');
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

function hasChinese(text) {
  return /[\u4e00-\u9fff]/.test(text);
}

function isSkipped(relative) {
  return (
    relative.includes('/__tests__/') ||
    /\.(test|spec)\.ts$/.test(relative) ||
    relative.startsWith('src/generated/')
  );
}

function hasChineseHeader(text) {
  const header = text.split('\n').slice(0, 30).join('\n');
  const match = /\/\*\*?[\s\S]*?\*\//.exec(header);
  if (match) return hasChinese(match[0]);
  const lineComments = header
    .split('\n')
    .filter((line) => line.trim().startsWith('//'))
    .join('\n');
  return hasChinese(lineComments);
}

function declarationComment(text, index) {
  const before = text.slice(0, index).split('\n').slice(-14).join('\n');
  const match = /\/\*\*?[\s\S]*?\*\/(?![\s\S]*\/\*\*?)/.exec(before);
  return match ? match[0] : '';
}

for (const file of walk(path.join(root, 'src'))) {
  const relative = path.relative(root, file).split(path.sep).join('/');
  if (isSkipped(relative)) continue;
  const text = fs.readFileSync(file, 'utf8');

  if (!hasChineseHeader(text)) violations.push(`${relative}|file-header`);

  const declaration =
    /^export\s+(?:abstract\s+)?(?:type|interface|class|enum|function|const)\s+[A-Za-z0-9_]+/gm;
  for (const match of text.matchAll(declaration)) {
    const comment = declarationComment(text, match.index ?? 0);
    if (!hasChinese(comment)) violations.push(`${relative}|export-comment`);
  }
}

const current = [...new Set(violations)].sort();
const baseline = fs.existsSync(baselinePath)
  ? new Set(JSON.parse(fs.readFileSync(baselinePath, 'utf8')))
  : new Set();

if (writeBaseline) {
  fs.writeFileSync(baselinePath, `${JSON.stringify(current, null, 2)}\n`);
  console.log(`comment baseline written (${current.length} items)`);
  process.exit(0);
}

const remaining = current.filter((item) => !baseline.has(item));
if (remaining.length > 0) {
  console.error(remaining.join('\n'));
  console.error(
    '\n公开文件头、导出类型/类/函数需要中文注释；历史文件见 scripts/comment-baseline.json。',
  );
  process.exit(1);
}
console.log(`comments ok (${baseline.size} baseline items)`);
