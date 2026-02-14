#!/usr/bin/env node
/**
 * SKYNITY - Database migration script (deploy)
 * Run with: node scripts/migrate-deploy.js
 * Or: npm run migrate:deploy
 * Requires DATABASE_URL in environment.
 */

const { execSync } = require('child_process')
const path = require('path')

const schemaPath = path.join(__dirname, '..', 'src', 'prisma', 'schema.prisma')
execSync(`npx prisma migrate deploy --schema=${schemaPath}`, {
  stdio: 'inherit',
  cwd: path.join(__dirname, '..')
})
