#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
GRAMMARS=("carla" "sake" "eva")

for lang in "${GRAMMARS[@]}"; do
  grammar_dir="$ROOT_DIR/grammars/tree-sitter-$lang"
  echo "==> Generating & testing tree-sitter-$lang"
  (
    cd "$grammar_dir"
    tree-sitter generate
    tree-sitter test
  )

  zed_lang_dir="$ROOT_DIR/editors/zed/languages/$lang"
  if [[ -d "$grammar_dir/queries" && -d "$zed_lang_dir" ]]; then
    echo "==> Syncing queries for $lang -> editors/zed/languages/$lang"
    cp "$grammar_dir/queries/"*.scm "$zed_lang_dir/"
  fi
done

echo "==> Done!"
