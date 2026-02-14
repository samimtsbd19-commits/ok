/**
 * SKYNITY - Mikrotik Profiles API
 * Manage user profiles
 */

import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/libs/auth'
import { createMikrotikAPI } from '@/libs/mikrotik'
import { z } from 'zod'
import crypto from 'crypto'

const prisma = new PrismaClient()

const ENCRYPTION_KEY = process.env.MIKROTIK_ENCRYPTION_KEY || 'your-32-character-secret-key-here'

function decrypt(text: string): string {
  const parts = text.split(':')
  const iv = Buffer.from(parts.shift()!, 'hex')
  const encryptedText = Buffer.from(parts.join(':'), 'hex')
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32)), iv)
  let decrypted = decipher.update(encryptedText)
  decrypted = Buffer.concat([decrypted, decipher.final()])
  return decrypted.toString()
}

const createProfileSchema = z.object({
  hostId: z.string(),
  name: z.string().min(1),
  sharedUsers: z.number().optional().default(1),
  rateLimit: z.string().optional(),
  sessionTimeout: z.string().optional(),
  idleTimeout: z.string().optional(),
  keepaliveTimeout: z.string().optional(),
  statusAutorefresh: z.string().optional(),
  transparentProxy: z.boolean().optional().default(false)
})

/**
 * GET /api/mikrotik/profiles
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const hostId = searchParams.get('hostId')

    const where: any = {}
    if (hostId) where.hostId = hostId

    const profiles = await prisma.mikrotikProfile.findMany({
      where,
      include: {
        host: { select: { name: true } },
        _count: { select: { users: true } }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ success: true, profiles })
  } catch (error: any) {
    console.error('Get profiles error:', error)
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}

/**
 * POST /api/mikrotik/profiles
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const validation = createProfileSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: 'Validation failed', errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const data = validation.data

    // Get host
    const host = await prisma.mikrotikHost.findUnique({ where: { id: data.hostId } })
    if (!host) {
      return NextResponse.json({ success: false, message: 'Host not found' }, { status: 404 })
    }

    // Connect to Mikrotik
    const api = createMikrotikAPI({
      host: host.ipAddress,
      user: host.username,
      password: decrypt(host.password),
      port: host.apiPort
    })

    await api.connect()

    // Add profile to Mikrotik
    await api.addUserProfile({
      name: data.name,
      sharedUsers: data.sharedUsers,
      rateLimit: data.rateLimit,
      sessionTimeout: data.sessionTimeout,
      idleTimeout: data.idleTimeout
    })

    await api.disconnect()

    // Save to database
    const profile = await prisma.mikrotikProfile.create({
      data,
      include: { host: { select: { name: true } } }
    })

    // Log
    await prisma.mikrotikLog.create({
      data: {
        hostId: data.hostId,
        type: 'SYSTEM',
        level: 'INFO',
        message: `Profile created: ${data.name}`,
        userId: (session.user as any).id
      }
    })

    return NextResponse.json({ success: true, message: 'Profile created', profile }, { status: 201 })
  } catch (error: any) {
    console.error('Create profile error:', error)
    return NextResponse.json({ success: false, message: 'Failed to create profile' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}
