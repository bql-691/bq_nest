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

function relativeOf(file) {
  return path.relative(root, file).split(path.sep).join('/');
}

function exportedModels(text) {
  return [
    ...text.matchAll(/^export\s+(?:abstract\s+)?(?:type|interface|enum|class)\s+([A-Za-z0-9_]+)/gm),
  ].map((match) => match[1]);
}

function exportedClasses(text) {
  return [...text.matchAll(/^export\s+(?:abstract\s+)?class\s+([A-Za-z0-9_]+)/gm)].map(
    (match) => match[1],
  );
}

function featureLayerOf(relative) {
  const parts = relative.split('/');
  if (parts[0] !== 'src' || parts[1] !== 'features') return '';
  return parts[3] ?? '';
}

for (const file of walk(path.join(root, 'src'))) {
  const relative = relativeOf(file);
  if (relative.includes('/__tests__/')) continue;

  const text = fs.readFileSync(file, 'utf8');
  const models = exportedModels(text);
  const classes = exportedClasses(text);
  const layer = featureLayerOf(relative);

  if (models.length > 1) {
    violations.push(
      `${relative}: 一个文件只允许一个导出模型/类型/枚举，当前有 ${models.join(', ')}`,
    );
  }

  if (layer === 'domain') {
    for (const name of classes) {
      if (/(Entity|Value|Dto|Mapper|Assembler)$/.test(name)) {
        violations.push(`${relative}: 领域类 ${name} 不加 Entity/Value/Dto/Mapper/Assembler 后缀`);
      }
    }
  }

  if (layer === 'application') {
    for (const name of classes) {
      if (/(Dto|Mapper|Assembler|Service)$/.test(name)) {
        violations.push(
          `${relative}: 用例类 ${name} 使用 *Application，不用 Dto/Mapper/Assembler/Service`,
        );
      }
    }
  }

  if (relative.endsWith('_dto.ts') && !relative.includes('/presentation/dto/')) {
    violations.push(`${relative}: *Dto 只能放在 presentation/dto`);
  }

  if (relative.includes('/presentation/dto/') && !relative.endsWith('_dto.ts')) {
    violations.push(`${relative}: presentation/dto 只放 *_dto.ts`);
  }

  if (
    relative.endsWith('_controller.ts') &&
    !relative.startsWith('src/app/health/') &&
    !relative.includes('/presentation/')
  ) {
    violations.push(`${relative}: *Controller 只能放在 presentation 或 app 根`);
  }

  if (relative.endsWith('_application.ts') && !relative.includes('/application/')) {
    violations.push(`${relative}: *Application 只能放在 application`);
  }

  if (relative.endsWith('_module.ts')) {
    const allowed =
      relative === 'src/app/app_module.ts' ||
      relative === 'src/infra/infra_module.ts' ||
      relative.startsWith('src/app/') ||
      relative.startsWith('src/infra/') ||
      /^src\/features\/[^/]+\/[^/]+_module\.ts$/.test(relative);
    if (!allowed) violations.push(`${relative}: *Module 只能放在 app/ 或 feature 根目录`);
  }

  if (/_entity\.ts$/.test(relative)) {
    violations.push(`${relative}: 实体文件用业务名，不用 *_entity.ts`);
  }

  if (/(_mapper|_assembler)\.ts$/.test(relative)) {
    violations.push(
      `${relative}: 不建 Mapper/Assembler；需要转换时用 parser/formatter 或 ReadModel.fromEntity`,
    );
  }

  if (relative.endsWith('_service.ts') && relative.includes('/application/')) {
    violations.push(`${relative}: application 使用 *Application，不新增 *Service`);
  }

  if (relative.endsWith('_gateway.ts')) {
    const isInterface = path.basename(relative).startsWith('i_');
    const allowed = isInterface
      ? relative.includes('/domain/i_infra/gateways/')
      : relative.includes('/infra/persistence/');
    if (!allowed) {
      violations.push(
        `${relative}: I*Gateway 放 domain/i_infra/gateways；*Gateway 实现放 infra/persistence`,
      );
    }
  }

  if (relative.endsWith('_convertor.ts') && !relative.includes('/infra/persistence/')) {
    violations.push(`${relative}: *Convertor 只放 infra/persistence`);
  }

  if (relative.endsWith('_projector.ts') && !relative.includes('/infra/workers/')) {
    violations.push(`${relative}: *Projector 只放 infra/workers`);
  }

  if (relative.endsWith('_projection.ts') && !relative.includes('/infra/workers/')) {
    violations.push(`${relative}: *Projection 只放 infra/workers/projections`);
  }

  if (relative.includes('/infra/')) {
    const forbidden = [
      ['_query.ts', '*Query 只放 application/queries，不放 infra'],
      ['_mapper.ts', '*Mapper 不属于 infra；持久化转换用 *Convertor'],
      ['_metrics.ts', '*Metrics 属于 application/read_models 或 domain/services，不放 infra'],
      ['_writer.ts', '*Writer 不是默认 infra 角色；用 *Gateway/*Repository 或 *Projector'],
    ];
    for (const [suffix, message] of forbidden) {
      if (relative.endsWith(suffix)) violations.push(`${relative}: ${message}`);
    }
  }
}

if (violations.length > 0) {
  console.error(violations.join('\n'));
  process.exit(1);
}

console.log('naming ok (one model per file, bq_react suffixes, server exceptions)');
