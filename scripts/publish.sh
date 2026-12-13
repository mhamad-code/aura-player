#!/usr/bin/env bash
# Creates a new GitHub repo with your token, pushes this project, which triggers the APK build workflow.
# Usage: GITHUB_TOKEN=ghp_xxx ./scripts/publish.sh [repo-name] [private|public]
# Token scopes: "repo" and "workflow" (classic), or Contents + Workflows + Administration (fine-grained).
set -euo pipefail
: "${GITHUB_TOKEN:?Set GITHUB_TOKEN first, e.g. GITHUB_TOKEN=ghp_xxx ./scripts/publish.sh}"
NAME="${1:-aura-player}"
VIS="${2:-public}"
PRIVATE=false; [ "$VIS" = "private" ] && PRIVATE=true
API=https://api.github.com
H=(-H "Authorization: Bearer $GITHUB_TOKEN" -H "Accept: application/vnd.github+json")

OWNER=$(curl -fsS "${H[@]}" $API/user | sed -n 's/.*"login": *"\([^"]*\)".*/\1/p' | head -1)
[ -n "$OWNER" ] || { echo "Token rejected by GitHub."; exit 1; }

CODE=$(curl -s -o /tmp/aura_repo.json -w '%{http_code}' "${H[@]}" -X POST $API/user/repos \
  -d "{\"name\":\"$NAME\",\"private\":$PRIVATE,\"description\":\"Aura: calm music player (Expo)\"}")
case "$CODE" in
  201) echo "Created $OWNER/$NAME" ;;
  422) echo "Repo $OWNER/$NAME already exists, pushing to it." ;;
  *)   echo "GitHub returned $CODE:"; cat /tmp/aura_repo.json; exit 1 ;;
esac

cd "$(dirname "$0")/.."   # always work from the project root
echo "Project folder: $(pwd)"
[ -f package.json ] || { echo "package.json not found here, wrong folder."; exit 1; }

[ -d .git ] || git init -q -b main
git add -A
if ! git -c user.name="${GIT_AUTHOR_NAME:-$OWNER}" -c user.email="${GIT_AUTHOR_EMAIL:-$OWNER@users.noreply.github.com}" commit -qm "Aura music player"; then
  git rev-parse --verify HEAD >/dev/null 2>&1 || { echo "Commit failed and nothing is committed yet:"; git status --short | head; exit 1; }
fi
echo "Files committed: $(git ls-files | wc -l)"
git branch -M main
AUTH=$(printf 'x-access-token:%s' "$GITHUB_TOKEN" | base64 | tr -d '\n')
if ! git -c http.extraheader="AUTHORIZATION: basic $AUTH" push -u "https://github.com/$OWNER/$NAME.git" main; then
  echo
  echo "Push failed. If the message mentions 'workflow' scope, create a token with the 'repo' AND 'workflow' scopes and run again."
  exit 1
fi

echo "Pushed. Build running: https://github.com/$OWNER/$NAME/actions"
echo "APK appears under the run's Artifacts (or under Releases if you push a tag like v1.0.0)."
