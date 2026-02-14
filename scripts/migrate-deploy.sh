#!/bin/sh
# SKYNITY - Run Prisma migrations for production/deploy
# Usage: ./scripts/migrate-deploy.sh
# Requires: DATABASE_URL in environment

set -e
cd "$(dirname "$0")/.."

echo "Running Prisma migrate deploy..."
npx prisma migrate deploy --schema=./src/prisma/schema.prisma
echo "Migrations completed."
