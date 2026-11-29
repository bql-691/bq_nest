import fs from 'node:fs';

const root = process.cwd();
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const version = fs.existsSync('VERSION') ? fs.readFileSync('VERSION', 'utf8').trim() : '';
const violations = [];

const forbidden = [
  '@nestjs/observe',
  '@nestjs/mau',
  '@nestjs/passport',
  'passport',
  'passport-jwt',
];
const dependencies = { ...pkg.dependencies, ...pkg.devDependencies };
for (const name of forbidden) {
  if (dependencies[name]) violations.push(`package.json: 不允许依赖 ${name}`);
}

if (!pkg.devDependencies?.dotenv) {
  violations.push('package.json: prisma7.config.ts 需要 devDependency dotenv');
}

if (pkg.scripts?.deploy) violations.push('package.json: 不保留厂商 deploy 脚本');

if (!version) {
  violations.push('VERSION: 文件不存在或为空');
} else if (pkg.version !== version) {
  violations.push(`VERSION: ${version} 与 package.json ${pkg.version} 不一致`);
}

if (violations.length > 0) {
  console.error(violations.join('\n'));
  process.exit(1);
}

console.log('tech ok (no vendor deps, dotenv for Prisma, version aligned)');
