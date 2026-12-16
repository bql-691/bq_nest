#!/usr/bin/env bash
# 创建项目，并把包名 bq_nest 换成项目名。
# 远程: curl -fsSL https://git.liangbaiqiang.com/bql/bq_nest/raw/branch/main/scripts/create.sh | bash -s -- shop
# 本地: bash scripts/create.sh local /path/to/shop
set -euo pipefail

HOST="https://git.liangbaiqiang.com"
OWNER="bql"
REPO="bq_nest"
REF="${BQ_REF:-main}"
NO_DOC=0
NO_RULES=0
SKIP_INSTALL=0
NO_INSTALL=0
NO_GIT=0
TEMPLATE_ROOT=""

usage() {
  echo "远程: curl -fsSL ${HOST}/${OWNER}/${REPO}/raw/branch/${REF}/scripts/create.sh | bash -s -- [--no-doc] [--no-rules] [--no-install] [--no-git] <项目名>" >&2
  echo "本地: bash scripts/create.sh local [--no-doc] [--no-rules] [--skip-install] [--no-install] [--no-git] <目录>" >&2
  echo "--no-doc       不带 doc 目录及其内部文件" >&2
  echo "--no-rules     不带 rules、skills，以及 .cursor 中的副本" >&2
  echo "--skip-install 只生成本地文件，不安装依赖、不生成 Prisma 客户端/数据库（仍格式化，测试用）" >&2
  echo "--no-install   不安装依赖、不生成 Prisma 客户端/数据库、不格式化（脚手架用，不需要 Prettier）" >&2
  echo "--no-git       跳过 git init 并移除 .git" >&2
  echo "项目名需为小写字母开头，只含小写字母、数字和连字符" >&2
}

require_name() {
  if [[ ! "$1" =~ ^[a-z][a-z0-9-]*$ ]]; then
    usage
    exit 1
  fi
}

require_node() {
  command -v node >/dev/null 2>&1 || {
    echo "需要 Node.js" >&2
    exit 1
  }
}

omit_optional() {
  local dest="$1"
  if [[ "$NO_DOC" == 1 ]]; then
    rm -rf "$dest/doc"
    echo "未包含 doc 目录"
  fi
  if [[ "$NO_RULES" == 1 ]]; then
    rm -rf "$dest/rules" "$dest/skills" "$dest/.cursor/rules" "$dest/.cursor/skills"
    rmdir "$dest/.cursor" 2>/dev/null || true
    echo "未包含 rules 与 skills"
  fi
  if [[ "$NO_DOC" == 1 || "$NO_RULES" == 1 ]]; then
    node --input-type=module - "$dest" "$NO_DOC" "$NO_RULES" <<'NODE'
import fs from 'node:fs';
import path from 'node:path';

const dest = process.argv[2];
const noDoc = process.argv[3] === '1';
const noRules = process.argv[4] === '1';
const readme = path.join(dest, 'README.md');
if (!fs.existsSync(readme)) process.exit(0);
const lines = fs
  .readFileSync(readme, 'utf8')
  .split('\n')
  .filter((line) => {
    if (noDoc && line.includes('](doc/')) return false;
    if (noRules && line.includes('](rules/')) return false;
    return true;
  });
fs.writeFileSync(readme, lines.join('\n'));
NODE
  fi
}

prune_generator_script() {
  local dest="$1"
  node --input-type=module - "$dest/package.json" <<'NODE'
import fs from 'node:fs';

const file = process.argv[2];
const pkg = JSON.parse(fs.readFileSync(file, 'utf8'));
if (!pkg.scripts?.['check:generator']) process.exit(0);
delete pkg.scripts['check:generator'];
fs.writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`);
NODE
}

format_project() {
  local dest="$1"
  if [[ -x "$dest/node_modules/.bin/prettier" ]]; then
    (cd "$dest" && npm run format >/dev/null)
  elif [[ -n "$TEMPLATE_ROOT" && -f "$TEMPLATE_ROOT/node_modules/prettier/bin/prettier.cjs" ]]; then
    (cd "$dest" && node "$TEMPLATE_ROOT/node_modules/prettier/bin/prettier.cjs" --write . >/dev/null)
  else
    echo "需要 Prettier：先在模板仓库执行 npm install，或去掉 --skip-install" >&2
    exit 1
  fi
  echo "已格式化生成文件"
}

finish_project() {
  local name="$1"
  local dest="$2"
  dest="$(cd "$dest" && pwd)"
  rm -rf "$dest/.harness"
  node "$dest/scripts/apply-name.mjs" "$name" "$dest"
  rm -f "$dest/scripts/create.sh" "$dest/scripts/apply-name.mjs" "$dest/scripts/check_generator.sh"
  omit_optional "$dest"
  prune_generator_script "$dest"
  cp "$dest/.env.example" "$dest/.env"
  if [[ "$NO_GIT" == 1 ]]; then
    rm -rf "$dest/.git"
    echo "已跳过 git init"
  else
    git init -b main "$dest" >/dev/null
  fi
  (
    cd "$dest"
    if [[ "$NO_INSTALL" == 1 ]]; then
      :
    elif [[ "$SKIP_INSTALL" == 1 ]]; then
      format_project "$dest"
    else
      if [[ "$NO_GIT" == 1 ]]; then
        HUSKY=0 npm install
      else
        npm install
      fi
      format_project "$dest"
      npx prisma generate
      npx prisma migrate deploy
    fi
  )
  echo "项目已创建: $dest"
  echo "包名已替换为 ${name}_nest"
  if [[ "$NO_INSTALL" == 1 ]]; then
    echo "已跳过依赖安装、Prisma 客户端/数据库生成和格式化"
  elif [[ "$SKIP_INSTALL" == 1 ]]; then
    echo "已跳过依赖安装、Prisma 客户端和数据库生成"
  else
    echo "已复制 .env，并生成 Prisma 客户端和数据库"
  fi
  echo "下一步: cd $dest && npm run start:dev"
}

create_remote() {
  local name="$1"
  require_name "$name"
  if [[ "$SKIP_INSTALL" == 1 ]]; then
    echo "--skip-install 只用于本地模式" >&2
    exit 1
  fi
  if [[ -e "$name" ]]; then
    echo "目录已存在: $name" >&2
    exit 1
  fi
  command -v curl >/dev/null 2>&1 || {
    echo "需要 curl" >&2
    exit 1
  }
  require_node

  local tmp archive url
  tmp="$(mktemp -d)"
  cleanup() { rm -rf "$tmp"; }
  trap cleanup EXIT

  archive="$tmp/src.tar.gz"
  url="${HOST}/${OWNER}/${REPO}/archive/${REF}.tar.gz"
  if ! curl -fsSL "$url" -o "$archive"; then
    echo "下载失败。请确认 ${OWNER}/${REPO} 上存在 ${REF}。" >&2
    exit 1
  fi
  if ! tar -tzf "$archive" >/dev/null 2>&1; then
    echo "下载到的不是源码包。服务器返回：" >&2
    head -c 500 "$archive" >&2 || true
    echo >&2
    exit 1
  fi

  mkdir -p "$tmp/src"
  tar -xzf "$archive" -C "$tmp/src"
  shopt -s nullglob
  local entries=("$tmp/src"/*)
  if [[ ${#entries[@]} -ne 1 || ! -d "${entries[0]}" ]]; then
    echo "压缩包结构异常" >&2
    exit 1
  fi

  mv "${entries[0]}" "$name"
  trap - EXIT
  cleanup
  finish_project "$name" "$name"
}

create_local() {
  local dest_arg="${1:-}"
  if [[ -z "$dest_arg" ]]; then
    usage
    exit 1
  fi
  if [[ -z "${BASH_SOURCE[0]:-}" || ! -f "${BASH_SOURCE[0]}" ]]; then
    echo "本地模式需要在已克隆的模板仓库里执行: bash scripts/create.sh local <目录>" >&2
    exit 1
  fi

  local source parent name dest
  source="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
  TEMPLATE_ROOT="$source"
  parent="$(dirname "$dest_arg")"
  if [[ ! -d "$parent" ]]; then
    echo "上级目录不存在: $parent" >&2
    exit 1
  fi
  name="$(basename "$dest_arg")"
  require_name "$name"
  dest="$(cd "$parent" && pwd)/$name"
  if [[ -e "$dest" ]]; then
    echo "目录已存在: $dest" >&2
    exit 1
  fi
  if [[ "$dest" == "$source" || "$dest" == "$source"/* ]]; then
    echo "目标目录不能放在模板仓库里面: $dest" >&2
    exit 1
  fi
  require_node

  mkdir -p "$dest"
  tar -C "$source" \
    --exclude .git \
    --exclude .harness \
    --exclude node_modules \
    --exclude dist \
    --exclude src/generated \
    --exclude coverage \
    --exclude '*.db' \
    --exclude .env \
    --exclude .agents \
    --exclude .claude \
    --exclude .windsurf \
    --exclude skills-lock.json \
    -cf - . | tar -C "$dest" -xf -
  finish_project "$name" "$dest"
}

positionals=()
for arg in "$@"; do
  case "$arg" in
    --no-doc) NO_DOC=1 ;;
    --no-rules) NO_RULES=1 ;;
    --skip-install) SKIP_INSTALL=1 ;;
    --no-install) NO_INSTALL=1 ;;
    --no-git) NO_GIT=1 ;;
    --) ;;
    *) positionals+=("$arg") ;;
  esac
done

if [[ "${positionals[0]:-}" == "local" ]]; then
  create_local "${positionals[1]:-}"
elif [[ -n "${positionals[0]:-}" ]]; then
  create_remote "${positionals[0]}"
else
  usage
  exit 1
fi
