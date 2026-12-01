#!/usr/bin/env bash
# 生成器回归检查：用本地模板生成 shop，并让生成物跑自己的 npm run check。
# 复用模板已安装的 node_modules，不执行 npm install，也不改用户 npm cache。
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [[ ! -f "$ROOT/scripts/create.sh" ]]; then
  echo "只能在模板仓库内运行: bash scripts/check_generator.sh" >&2
  exit 1
fi
if [[ ! -f "$ROOT/node_modules/prettier/bin/prettier.cjs" ]]; then
  echo "缺少模板依赖：先在 $ROOT 执行 npm install" >&2
  exit 1
fi

TMP="$(mktemp -d "${TMPDIR:-/tmp}/bq-nest-generator.XXXXXX")"
cleanup() { rm -rf "$TMP"; }
trap cleanup EXIT

bash "$ROOT/scripts/create.sh" local "$TMP/shop" --skip-install
ln -s "$ROOT/node_modules" "$TMP/shop/node_modules"

cd "$TMP/shop"
npm run check
echo "generator ok: 生成项目通过 npm run check"
