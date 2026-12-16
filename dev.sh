#!/usr/bin/env bash
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# تشغيل دوكر اختياري لو بعتّ فلاج --docker
if [[ "$1" == "--docker" ]]; then
  echo "Starting Docker containers..."
  docker compose -f "$ROOT_DIR/docker-compose.yaml" up -d
fi

# تنظيف وقفل كل العمليات مع بعض عند الضغط على Ctrl+C
cleanup() {
  trap - SIGINT SIGTERM EXIT
  echo ""
  echo "Stopping all EduBot services..."
  kill 0 2>/dev/null || true
}
trap cleanup SIGINT SIGTERM EXIT

echo "Starting .NET Backend..."
dotnet run --project "$ROOT_DIR/backend/EduBot.Api" &

echo "Starting Python AI Service..."
(
  cd "$ROOT_DIR/ai"
  source .venv/bin/activate
  fastapi dev main.py
) &

echo "Starting Frontend (App)..."
(
  cd "$ROOT_DIR/frontend/app"
  npm run dev
) &

echo "Starting Frontend (Board)..."
(
  cd "$ROOT_DIR/frontend/board"
  npm run dev
) &

wait
