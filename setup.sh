#!/usr/bin/env bash
# ==============================================================================
# Launch Video Studio — Smart One-Click Setup & Readiness Script (`./setup.sh`)
#
# Automatically detects and prepares:
#   - Node.js (>=20) & package manager (`pnpm` if installed, else built-in `npm`)
#   - Python (>=3.10) across PATH / Homebrew / `.venv` + `numpy` & `Pillow`
#   - FFmpeg & FFprobe (auto-installs via Homebrew on macOS if missing)
#   - Isolated `chrome-headless-shell` (`npx remotion browser ensure`)
#   - `.env` configuration (interactive in terminal; clean skip in AI mode)
#
# Usage:
#   ./setup.sh                   # Interactive one-click setup
#   ./setup.sh --non-interactive # AI / automated setup (no stdin prompts)
#   ./setup.sh --reconfigure     # Re-prompt all .env keys
#   ./setup.sh --check           # Run doctor check only
# ==============================================================================
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

RECONFIGURE=0
NON_INTERACTIVE=0
CHECK_ONLY=0

for arg in "$@"; do
  case "$arg" in
    --reconfigure) RECONFIGURE=1 ;;
    --non-interactive) NON_INTERACTIVE=1 ;;
    --check) CHECK_ONLY=1 ;;
    -h|--help)
      echo "Usage: ./setup.sh [--reconfigure] [--non-interactive] [--check]"
      exit 0
      ;;
    *)
      echo "Unknown option: $arg"
      echo "Usage: ./setup.sh [--reconfigure] [--non-interactive] [--check]"
      exit 1
      ;;
  esac
done

# ------------------------------------------------------------------------------
# Helper: Smart Python >= 3.10 Detector (`.venv` -> PATH -> Homebrew -> brew)
# ------------------------------------------------------------------------------
is_valid_python() {
  local bin="$1"
  [[ -x "$bin" ]] || return 1
  "$bin" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)' >/dev/null 2>&1
}

detect_python() {
  local candidates=(
    "$ROOT_DIR/.venv/bin/python3"
    "$(command -v python3 2>/dev/null || true)"
    "$(command -v python3.13 2>/dev/null || true)"
    "$(command -v python3.12 2>/dev/null || true)"
    "$(command -v python3.11 2>/dev/null || true)"
    "$(command -v python3.10 2>/dev/null || true)"
    "/opt/homebrew/bin/python3"
    "/opt/homebrew/bin/python3.13"
    "/opt/homebrew/bin/python3.12"
    "/opt/homebrew/bin/python3.11"
    "/usr/local/bin/python3"
  )
  for cand in "${candidates[@]}"; do
    if [[ -n "$cand" ]] && is_valid_python "$cand"; then
      echo "$cand"
      return 0
    fi
  done
  return 1
}

echo "========================================================================"
echo "  Launch Video Studio — 智能一键环境准备 (Smart Setup)"
echo "========================================================================"

PY_BIN="$(detect_python || true)"

if [[ "$CHECK_ONLY" -eq 1 ]]; then
  exec "${PY_BIN:-python3}" scripts/doctor.py
fi

# ------------------------------------------------------------------------------
# 1. System Runtimes: Node.js (>=20), Python (>=3.10), FFmpeg
# ------------------------------------------------------------------------------
echo "[1/5] 智能检测基础环境 (Node.js / Python / FFmpeg)..."

if ! command -v node >/dev/null 2>&1; then
  if [[ "$(uname -s)" == "Darwin" ]] && command -v brew >/dev/null 2>&1; then
    echo "  [..] 未检测到 Node.js，正在通过 Homebrew 自动安装..."
    brew install node
  else
    echo "  [FAIL] 未找到 Node.js (>=20)。请先安装 Node.js: https://nodejs.org/"
    exit 1
  fi
fi

NODE_MAJOR="$(node -p "process.versions.node.split('.')[0]")"
if [[ "$NODE_MAJOR" -lt 20 ]]; then
  echo "  [FAIL] 当前 Node.js 版本过低 ($(node -v))，需要 >= 20。"
  exit 1
fi
echo "  [OK] Node.js $(node -v) ($(command -v node))"

if [[ -z "$PY_BIN" ]]; then
  if [[ "$(uname -s)" == "Darwin" ]] && command -v brew >/dev/null 2>&1; then
    echo "  [..] 未检测到 Python >= 3.10，正在通过 Homebrew 自动安装 python@3.12..."
    brew install python@3.12
    PY_BIN="$(detect_python || true)"
  fi
fi
if [[ -z "$PY_BIN" ]]; then
  echo "  [FAIL] 未找到 Python >= 3.10。macOS 可运行: brew install python@3.12"
  exit 1
fi
echo "  [OK] Python $("$PY_BIN" -c 'import platform; print(platform.python_version())') ($PY_BIN)"

if ! command -v ffmpeg >/dev/null 2>&1 || ! command -v ffprobe >/dev/null 2>&1; then
  if [[ "$(uname -s)" == "Darwin" ]] && command -v brew >/dev/null 2>&1; then
    echo "  [..] 未检测到 FFmpeg，正在通过 Homebrew 自动安装..."
    brew install ffmpeg
  else
    echo "  [FAIL] 未找到 ffmpeg / ffprobe。请先安装 FFmpeg (macOS: brew install ffmpeg | Ubuntu: sudo apt install ffmpeg)"
    exit 1
  fi
fi
echo "  [OK] FFmpeg $(ffmpeg -version | head -n 1 | awk '{print $3}')"

# ------------------------------------------------------------------------------
# 2. Smart Python Dependency Install (`uv` / `pip` / `--break-system-packages` / `.venv`)
# ------------------------------------------------------------------------------
echo "[2/5] 检测 Python 依赖 (numpy / Pillow)..."
if "$PY_BIN" -c "import numpy, PIL" >/dev/null 2>&1; then
  echo "  [OK] numpy & Pillow 已就绪"
else
  echo "  [..] 正在自动安装 Python 依赖 (requirements.txt)..."
  if command -v uv >/dev/null 2>&1 && uv pip install --python "$PY_BIN" -r requirements.txt >/dev/null 2>&1; then
    echo "  [OK] 已通过 uv 安装完成"
  elif "$PY_BIN" -m pip install --quiet -r requirements.txt >/dev/null 2>&1; then
    echo "  [OK] 已通过 pip 安装完成"
  elif "$PY_BIN" -m pip install --quiet --break-system-packages -r requirements.txt >/dev/null 2>&1; then
    echo "  [OK] 已通过 pip (--break-system-packages) 安装完成"
  else
    echo "  [..] 系统 Python 受限，自动创建项目本地虚拟环境 .venv..."
    "$PY_BIN" -m venv "$ROOT_DIR/.venv"
    PY_BIN="$ROOT_DIR/.venv/bin/python3"
    "$PY_BIN" -m pip install --quiet -r requirements.txt
    echo "  [OK] 已在 .venv 中安装完成 ($PY_BIN)"
  fi
fi

# ------------------------------------------------------------------------------
# 3. Smart Node Package Manager Detection (`pnpm` -> `npm`)
# ------------------------------------------------------------------------------
echo "[3/5] 检测视频渲染引擎依赖 (Remotion)..."
if [[ -x "node_modules/.bin/remotion" ]]; then
  echo "  [OK] Remotion 依赖已就绪"
else
  if command -v pnpm >/dev/null 2>&1; then
    echo "  [..] 检测到 pnpm ($(pnpm -v))，正在执行 pnpm install..."
    pnpm install
  elif command -v npm >/dev/null 2>&1; then
    echo "  [..] 未检测到 pnpm，自动使用 Node 内置 npm ($(npm -v)) 安装依赖..."
    npm install --no-audit --no-fund
  else
    echo "  [FAIL] 未找到 pnpm 或 npm。"
    exit 1
  fi
  echo "  [OK] Remotion 依赖安装完成"
fi

# ------------------------------------------------------------------------------
# 4. Isolated Headless Browser (`chrome-headless-shell`)
# ------------------------------------------------------------------------------
echo "[4/5] 检测隔离版无头浏览器..."
npx remotion browser ensure
echo "  [OK] 隔离版无头浏览器已就绪"

# ------------------------------------------------------------------------------
# 5. `.env` Configuration (Interactive in terminal, skipped in --non-interactive)
# ------------------------------------------------------------------------------
echo "[5/5] 检查 .env 配置..."
if [[ ! -f ".env" ]]; then
  cp .env.example .env
  echo "  [OK] 已从 .env.example 生成 .env"
fi

read_env_val() {
  "$PY_BIN" - "$1" <<'PY'
import pathlib, sys
key = sys.argv[1]
p = pathlib.Path(".env")
if not p.exists():
    sys.exit(0)
for raw in p.read_text(encoding="utf-8", errors="ignore").splitlines():
    s = raw.strip()
    if not s or s.startswith("#") or "=" not in s:
        continue
    if s.startswith("export "):
        s = s[7:].strip()
    k, v = s.split("=", 1)
    if k.strip() == key:
        print(v.strip().strip("\"'"))
        break
PY
}

upsert_env_val() {
  "$PY_BIN" - "$1" "$2" <<'PY'
import pathlib, sys
key, val = sys.argv[1], sys.argv[2]
p = pathlib.Path(".env")
lines = p.read_text(encoding="utf-8").splitlines() if p.exists() else []
out = []
found = False
for line in lines:
    stripped = line.strip()
    if not stripped.startswith("#") and "=" in stripped:
        k = stripped.removeprefix("export ").split("=", 1)[0].strip()
        if k == key:
            out.append(f"{key}={val}")
            found = True
            continue
    out.append(line)
if not found:
    out.append(f"{key}={val}")
p.write_text("\n".join(out) + "\n", encoding="utf-8")
PY
}

if [[ "$NON_INTERACTIVE" -eq 0 && -t 0 ]]; then
  CUR_FISH="$(read_env_val FISHAUDIO_API_KEY)"
  if [[ -z "$CUR_FISH" || "$RECONFIGURE" -eq 1 ]]; then
    echo ""
    echo "  ▶ [必填 · 免费] Fish Audio 配音密钥 (https://fish.audio/zh-CN/app/api-keys/):"
    if [[ -n "$CUR_FISH" ]]; then
      read -r -p "    请输入 FISHAUDIO_API_KEY (直接回车保留当前配置): " INPUT_FISH
    else
      read -r -p "    请输入 FISHAUDIO_API_KEY: " INPUT_FISH
    fi
    if [[ -n "${INPUT_FISH:-}" ]]; then
      upsert_env_val "FISHAUDIO_API_KEY" "$INPUT_FISH"
    fi
  else
    echo "  [OK] FISHAUDIO_API_KEY 已配置"
  fi

  CUR_KIE="$(read_env_val KIE_API_KEY)"
  if [[ -z "$CUR_KIE" || "$RECONFIGURE" -eq 1 ]]; then
    echo ""
    echo "  ▶ [可选 · 付费] kie.ai Suno V6 定制配乐密钥 (留空则自动使用内置 6 首配乐):"
    read -r -p "    请输入 KIE_API_KEY (直接回车跳过): " INPUT_KIE
    if [[ -n "${INPUT_KIE:-}" ]]; then
      upsert_env_val "KIE_API_KEY" "$INPUT_KIE"
    fi
  else
    echo "  [OK] KIE_API_KEY 已配置"
  fi

  CUR_MAGPIE_URL="$(read_env_val MAGPIE_BASE_URL)"
  CUR_MAGPIE_MODEL="$(read_env_val MAGPIE_IMAGE_MODEL)"
  if [[ "$RECONFIGURE" -eq 1 || -z "$CUR_MAGPIE_URL" ]]; then
    echo ""
    echo "  ▶ [可选 · Magpie GPT 号池生图] OpenAI 兼容生图网关:"
    DEFAULT_URL="${CUR_MAGPIE_URL:-http://127.0.0.1:3425/v1}"
    read -r -p "    MAGPIE_BASE_URL [${DEFAULT_URL}]: " INPUT_MAGPIE_URL
    upsert_env_val "MAGPIE_BASE_URL" "${INPUT_MAGPIE_URL:-$DEFAULT_URL}"

    DEFAULT_MODEL="${CUR_MAGPIE_MODEL:-gptfree-pool/gpt-image-2.6}"
    read -r -p "    MAGPIE_IMAGE_MODEL [${DEFAULT_MODEL}]: " INPUT_MAGPIE_MODEL
    upsert_env_val "MAGPIE_IMAGE_MODEL" "${INPUT_MAGPIE_MODEL:-$DEFAULT_MODEL}"

    read -r -p "    MAGPIE_API_KEY (如未开启网关鉴权直接回车跳过): " INPUT_MAGPIE_KEY
    if [[ -n "${INPUT_MAGPIE_KEY:-}" ]]; then
      upsert_env_val "MAGPIE_API_KEY" "$INPUT_MAGPIE_KEY"
    fi
  else
    echo "  [OK] Magpie 生图配置已就绪 (${CUR_MAGPIE_URL}, model=${CUR_MAGPIE_MODEL:-gptfree-pool/gpt-image-2.6})"
  fi
  echo ""
fi

# ------------------------------------------------------------------------------
# Final Doctor Check
# ------------------------------------------------------------------------------
"$PY_BIN" scripts/doctor.py
