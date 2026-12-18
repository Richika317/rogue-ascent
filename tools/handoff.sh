#!/bin/sh
# Read the other session's work without switching branches or modifying the worktree.
set -eu
cd "$(git rev-parse --show-toplevel)"
export GIT_TERMINAL_PROMPT=0
printf '\n# 手元の状態\n'
git status --short --branch
git log -1 --format='%h %s'

offline() {
  printf '\nGitHub の最新状態は未照合。手元の記録を表示します。\n' >&2
  cat HANDOFF.md
  exit 1
}

# A cloud checkout may track only main. Discover live refs so deleted branches stay out.
refs=$(git ls-remote --heads origin main 'feature/*' 'claude/*' 'codex/*') || offline
printf '%s\n' "$refs" | grep -q '[[:space:]]refs/heads/main$' || offline
set --
for name in $(printf '%s\n' "$refs" | cut -f2); do
  set -- "$@" "$name:refs/remotes/origin/${name#refs/heads/}"
done
git fetch --quiet --no-tags --no-write-fetch-head origin "$@" || offline
main=refs/remotes/origin/main
printf '\n# GitHub main\n'
git log -1 --format='%h %s' "$main"
git show "$main:HANDOFF.md" || offline
if ! git diff --quiet "$main" -- HANDOFF.md; then
  printf '\n# 手元の引き継ぎは main と異なります\n'
  cat HANDOFF.md
fi
for spec do
  ref=${spec#*:}
  [ "$ref" != "$main" ] || continue
  if git merge-base --is-ancestor "$ref" "$main"; then continue; fi
  printf '\n# %s\n' "${ref#refs/remotes/}"
  git log -4 --format='%h %s' "$main..$ref"
  if ! base=$(git merge-base "$main" "$ref"); then
    printf '共通の履歴を取得できません。浅い複製では未統合かどうかを別途確認してください。\n'
    base=$main
  fi
  if ! git diff --quiet "$base" "$ref" -- HANDOFF.md &&
     ! git diff --quiet "$main" "$ref" -- HANDOFF.md &&
     git cat-file -e "$ref:HANDOFF.md" 2>/dev/null; then
    git show "$ref:HANDOFF.md"
  fi
done
