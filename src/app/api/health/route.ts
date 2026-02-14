/**
 * SKYNITY - Health Check API
 * GET /api/health - Used by Dokploy and load balancers
 * Returns 200 when app is ready, 503 when unhealthy
 */

import { NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET() {
  try {
    const dbOk = await checkDatabase()

    const health = {
      status: dbOk ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      service: 'skynity-admin',
      uptime: process.uptime(),
      database: dbOk ? 'connected' : 'disconnected'
    }

    if (!dbOk) {
      return NextResponse.json(health, { status: 503 })
    }

    return NextResponse.json(health, { status: 200 })
  } catch (error) {
    return NextResponse.json(
      {
        status: 'error',
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

async function checkDatabase(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`
    return true
  } catch {
    return false
  } finally {
    await prisma.$disconnect()
  }
}
