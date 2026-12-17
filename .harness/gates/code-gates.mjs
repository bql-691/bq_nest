#!/usr/bin/env node
/**
 * bq_nest G5 代码门禁的 bq-framework/1 协议包装。
 *
 * 背景：
 * - bq_nest 的代码约束脚本仍在框架仓根 `scripts/`（check_structure/naming/architecture/
 *   file_size/comments/docs/i18n/tech 八个 `check_*.mjs`）；
 * - harness 的 framework gate 只接受 stdout 的 `{ findings: [...] }` JSON；
 * - 交付项目的代码在项目根（`bq init --from-product` 默认不安装依赖），框架脚本不复制到项目。
 *
 * 行为：
 * - 从环境变量 `BQ_PROJECT_ROOT` 读取被检查项目根（harness `runFrameworkGates` 注入）；
 * - 单交付项目的代码根是项目根；PC bundle（project.json#mode=bundle）的代码根固定为
 *   `<项目根>/bq_nest/`。解析后的代码根必须有自己的 `package.json`；否则在 stderr 说明后
 *   输出空 findings（显式跳过，不静默把“没找到代码”当“检查通过”）；
 * - 直接用 argv 运行框架仓根 `scripts/` 的八个依赖无关代码检查脚本，cwd=解析后的代码根、shell=false；
 *   这些脚本以 cwd 为检查根，因此不传 `--root` 参数；
 * - 每个失败检查输出一条 error finding（code 前缀 `CODE-GATE-`），包装自身始终退出 0；
 *   脚本缺失、启动失败、非 0 退出、信号终止、脚本自身因缺失输入/依赖报错都转为 finding，
 *   不跳过、不静默通过；
 * - `format:check`（Prettier）与 `lint`（oxlint）依赖 npm 安装与格式化环境，不在此 G5 代码约束
 *   gate 内；由项目在安装依赖后通过自己的 `npm run check` 执行，原因见 `.harness/README.md`。
 *
 * 不修改、不重写框架代码检查；不要求项目复制框架脚本。
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
// .harness/gates -> 框架仓根
const FRAMEWORK_ROOT = path.resolve(HERE, '..', '..');
const SCRIPTS_DIR = path.join(FRAMEWORK_ROOT, 'scripts');
const PROJECT_ROOT_ENV = 'BQ_PROJECT_ROOT';
const COMPONENT_DIR = 'bq_nest';
const MAX_CAPTURE = 8 * 1024 * 1024;
const MAX_MESSAGE_OUTPUT = 4000;

// 代码约束：与框架 `npm run check` 中的 check:* 脚本一一对应（不含 install/format-dependent
// 的 format:check / lint，也不含仅用于框架模板回归的 check_generator.sh）。
const CHECKS = [
  { label: 'structure', script: 'check_structure.mjs' },
  { label: 'naming', script: 'check_naming.mjs' },
  { label: 'architecture', script: 'check_architecture.mjs' },
  { label: 'size', script: 'check_file_size.mjs' },
  { label: 'comments', script: 'check_comments.mjs' },
  { label: 'docs', script: 'check_docs.mjs' },
  { label: 'i18n', script: 'check_i18n.mjs' },
  { label: 'tech', script: 'check_tech.mjs' },
];

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function appendLimited(current, chunk, limit) {
  const next = current + chunk;
  return next.length > limit ? next.slice(-limit) : next;
}

function concise(text, limit = MAX_MESSAGE_OUTPUT) {
  const value = String(text || '').replace(/\r\n/g, '\n').trim();
  if (!value) return '';
  return value.length > limit ? `…[truncated]\n${value.slice(-limit)}` : value;
}

function combinedOutput(result) {
  const parts = [];
  if (result.stderr && result.stderr.trim()) parts.push(result.stderr.trim());
  if (result.stdout && result.stdout.trim()) parts.push(result.stdout.trim());
  return parts.join('\n');
}

function makeFinding(code, message, fixHint = '') {
  return { code, severity: 'error', message, files: [], fixHint };
}

function exitSummary(result) {
  if (result.error) return `无法启动：${result.error.message}`;
  if (result.exitCode === null) {
    return `被信号终止${result.signal ? `（${result.signal}）` : ''}`;
  }
  return `exit ${result.exitCode}${result.signal ? `（signal ${result.signal}）` : ''}`;
}

/**
 * 用 spawn + argv（shell:false）跑框架脚本；cwd 是被检查项目根，脚本据此定位源码。
 * 输出只保留尾部用于 finding；脚本缺失或启动失败同样由调用方转为 finding。
 */
function runScript(scriptPath, cwd) {
  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let settled = false;
    let child;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      resolve({ stdout, stderr, ...result });
    };

    try {
      child = spawn(process.execPath, [scriptPath], {
        cwd,
        // 安全边界：argv 数组、不经过 shell；manifest/env 中的字符串不会被解释。
        shell: false,
        stdio: ['ignore', 'pipe', 'pipe'],
        // 子检查脚本看到的是解析后的代码根（bundle 时为 <项目根>/bq_nest），与 cwd 一致。
        env: { ...process.env, [PROJECT_ROOT_ENV]: cwd },
      });
    } catch (error) {
      finish({ exitCode: null, signal: null, error });
      return;
    }

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
      stdout = appendLimited(stdout, chunk, MAX_CAPTURE);
    });
    child.stderr.on('data', (chunk) => {
      stderr = appendLimited(stderr, chunk, MAX_CAPTURE);
    });
    child.on('error', (error) => finish({ exitCode: null, signal: null, error }));
    child.on('close', (code, signal) => finish({ exitCode: code, signal, error: null }));
  });
}

function emit(findings) {
  process.stdout.write(`${JSON.stringify({ findings })}\n`);
}

/**
 * 解析被检查的代码根：
 * - single（无 project.json 或 mode!=bundle）：项目根；
 * - bundle：固定组件目录 <项目根>/bq_nest。
 * project.json 缺失/坏掉按单交付项目根处理，保持旧行为；不读取 ends 猜测。
 */
function resolveCodeRoot(projectRoot) {
  let project = null;
  try {
    project = JSON.parse(fs.readFileSync(path.join(projectRoot, 'project.json'), 'utf8'));
  } catch {
    project = null;
  }
  if (project && project.mode === 'bundle') {
    return { mode: 'bundle', codeRoot: path.join(projectRoot, COMPONENT_DIR) };
  }
  return { mode: 'single', codeRoot: projectRoot };
}

function checkFinding(check, result, projectRoot) {
  const output = concise(combinedOutput(result));
  const message =
    `bq_nest 代码门禁 ${check.label}（${check.script}）失败（${exitSummary(result)}，项目根：${projectRoot}）` +
    (output ? `：\n${output}` : '（无输出）');
  return makeFinding(
    `CODE-GATE-${check.label.toUpperCase()}`,
    message,
    `在项目根修复后重跑；若脚本报缺少输入/依赖，先补齐项目文件或执行安装（不要跳过检查）。` +
      `复现：在项目根执行 node <框架仓>/scripts/${check.script}`,
  );
}

function safeScriptPath(script) {
  if (!isNonEmptyString(script) || script !== path.basename(script)) return null;
  if (!script.endsWith('.mjs')) return null;
  const resolved = path.resolve(SCRIPTS_DIR, script);
  if (path.dirname(resolved) !== SCRIPTS_DIR) return null;
  return fs.existsSync(resolved) ? resolved : null;
}

async function main() {
  const envRoot = process.env[PROJECT_ROOT_ENV];
  if (!isNonEmptyString(envRoot)) {
    emit([
      makeFinding(
        'CODE-GATE-PROJECT-ROOT-MISSING',
        `bq_nest 代码门禁缺少环境变量 ${PROJECT_ROOT_ENV}；无法定位被检查项目根。`,
        '由 harness 的 runFrameworkGates 注入 BQ_PROJECT_ROOT；不要手工省略该变量。',
      ),
    ]);
    return;
  }

  const projectRoot = path.resolve(envRoot.trim());
  let projectStat;
  try {
    projectStat = fs.statSync(projectRoot);
  } catch (error) {
    emit([
      makeFinding(
        'CODE-GATE-PROJECT-ROOT-INVALID',
        `bq_nest 代码门禁无法读取项目根 ${projectRoot}：${error.message}`,
        '检查项目目录是否存在，并确认 harness 传入的 --dir/root。',
      ),
    ]);
    return;
  }
  if (!projectStat.isDirectory()) {
    emit([
      makeFinding(
        'CODE-GATE-PROJECT-ROOT-INVALID',
        `bq_nest 代码门禁的项目根不是目录：${projectRoot}`,
        '检查项目目录是否存在，并确认 harness 传入的 --dir/root。',
      ),
    ]);
    return;
  }

  // 单交付项目的代码根 = 项目根；PC bundle 的代码根 = <项目根>/bq_nest。
  // 解析后的代码根没有 package.json 时显式跳过并写 stderr，绝不把“没有可检查代码”伪装成检查通过。
  const { mode, codeRoot } = resolveCodeRoot(projectRoot);
  if (!fs.existsSync(path.join(codeRoot, 'package.json'))) {
    process.stderr.write(
      `[code-gates] skip: ${codeRoot} 没有 package.json；bq_nest 代码门禁检查${mode === 'bundle' ? `bundle 组件 ${COMPONENT_DIR}/` : '单交付项目根'}代码。\n`,
    );
    emit([]);
    return;
  }

  const findings = [];
  const missingScripts = [];
  let checked = 0;

  for (const check of CHECKS) {
    const scriptPath = safeScriptPath(check.script);
    if (!scriptPath) {
      missingScripts.push(check.script);
      continue;
    }
    const result = await runScript(scriptPath, codeRoot);
    if (!result.error && result.exitCode === 0) {
      checked += 1;
      continue;
    }
    findings.push(checkFinding(check, result, codeRoot));
  }

  if (missingScripts.length > 0) {
    findings.push(
      makeFinding(
        'CODE-GATE-SCRIPTS-MISSING',
        `bq_nest 代码门禁找不到框架脚本：${missingScripts.join(', ')}（框架仓：${FRAMEWORK_ROOT}）。`,
        '确认 bq_nest 框架仓完整（scripts/check_*.mjs 与基线文件存在），并重新获取框架版本。',
      ),
    );
  }

  if (findings.length === 0) {
    process.stderr.write(
      `[code-gates] check:code ok（${checked} 项） · ${codeRoot}\n`,
    );
  } else {
    process.stderr.write(
      `[code-gates] check:code failed（${findings.length} 项） · ${codeRoot}\n`,
    );
  }
  emit(findings);
}

try {
  await main();
} catch (error) {
  emit([
    makeFinding(
      'CODE-GATE-INTERNAL-ERROR',
      `bq_nest 代码门禁包装自身异常：${error?.stack || error?.message || String(error)}`,
      '修复 .harness/gates/code-gates.mjs 或框架脚本；该错误不会被当作通过。',
    ),
  ]);
}
