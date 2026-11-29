import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const violations = [];

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'generated' || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith('.md')) out.push(full);
  }
  return out;
}

function linksOf(text) {
  return [...text.matchAll(/\]\(<([^>]+)>\)/g), ...text.matchAll(/\]\(([^)<]+)\)/g)].map((match) =>
    match[1].trim(),
  );
}

function relativeOf(file) {
  return path.relative(root, file).split(path.sep).join('/');
}

const files = [
  ...walk(path.join(root, 'doc')),
  ...walk(path.join(root, 'rules')),
  path.join(root, 'README.md'),
].filter((file) => fs.existsSync(file));

for (const file of files) {
  const text = fs.readFileSync(file, 'utf8');
  for (const link of linksOf(text)) {
    if (
      link.length === 0 ||
      link.startsWith('#') ||
      link.startsWith('http://') ||
      link.startsWith('https://') ||
      link.startsWith('mailto:')
    ) {
      continue;
    }
    const target = link.split('#')[0];
    if (target.length === 0) continue;
    const resolved = path.resolve(path.dirname(file), target);
    if (!fs.existsSync(resolved)) {
      violations.push(`${relativeOf(file)}: 链接不存在 ${link}`);
    }
  }
}

if (violations.length > 0) {
  console.error(violations.join('\n'));
  process.exit(1);
}

console.log(`docs ok (${files.length} files, links resolve)`);
