import fs from 'node:fs';

const root = process.cwd();
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const baseline = JSON.parse(fs.readFileSync('scripts/tech-baseline.json', 'utf8'));
const version = fs.existsSync('VERSION') ? fs.readFileSync('VERSION', 'utf8').trim() : '';
const violations = [];

const runtime = new Set([...baseline.runtime, ...baseline.optionalRuntime]);
const dev = new Set([...baseline.dev, ...baseline.optionalDev]);
const forbidden = new Set(baseline.forbidden);

for (const name of Object.keys(pkg.dependencies ?? {})) {
  if (forbidden.has(name)) violations.push(`package.json: 禁止运行时依赖 ${name}`);
  else if (!runtime.has(name)) violations.push(`package.json: 未登记的运行时依赖 ${name}`);
}

for (const name of Object.keys(pkg.devDependencies ?? {})) {
  if (forbidden.has(name)) violations.push(`package.json: 禁止开发依赖 ${name}`);
  else if (!dev.has(name)) violations.push(`package.json: 未登记的开发依赖 ${name}`);
}

if (!pkg.devDependencies?.dotenv) {
  violations.push('package.json: prisma7.config.ts 需要 devDependency dotenv');
}

if (pkg.scripts?.deploy) violations.push('package.json: 不保留厂商 deploy 脚本');

if (pkg.engines?.node !== '>=22') {
  violations.push('package.json: engines.node 应为 >=22');
}

if (!version) {
  violations.push('VERSION: 文件不存在或为空');
} else if (pkg.version !== version) {
  violations.push(`VERSION: ${version} 与 package.json ${pkg.version} 不一致`);
}

if (violations.length > 0) {
  console.error(violations.join('\n'));
  process.exit(1);
}

console.log(
  `tech ok (${runtime.size} runtime, ${dev.size} dev, ${baseline.optionalRuntime.length + baseline.optionalDev.length} opt-in, ${forbidden.size} forbidden)`,
);
