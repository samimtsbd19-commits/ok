/**
 * SKYNITY - Mikrotik Hotspot Users API
 * Manage hotspot users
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

const createUserSchema = z.object({
  hostId: z.string(),
  username: z.string().min(1),
  password: z.string().min(1),
  profileId: z.string().optional(),
  macAddress: z.string().optional(),
  comment: z.string().optional(),
  expiresAt: z.string().optional()
})

/**
 * GET /api/mikrotik/hotspot-users
 * Get all hotspot users
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const hostId = searchParams.get('hostId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''

    const where: any = {}
    if (hostId) where.hostId = hostId
    if (search) {
      where.OR = [
        { username: { contains: search, mode: 'insensitive' } },
        { comment: { contains: search, mode: 'insensitive' } }
      ]
    }
    if (status) where.status = status

    const [users, total] = await Promise.all([
      prisma.mikrotikHotspotUser.findMany({
        where,
        include: {
          host: { select: { name: true, ipAddress: true } },
          profile: { select: { name: true } }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.mikrotikHotspotUser.count({ where })
    ])

    return NextResponse.json({
      success: true,
      users,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
    })
  } catch (error: any) {
    console.error('Get hotspot users error:', error)
    return NextResponse.json(
      { success: false, message: 'Internal server error', error: error.message },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

/**
 * POST /api/mikrotik/hotspot-users
 * Create hotspot user
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const validation = createUserSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: 'Validation failed', errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { hostId, username, password, profileId, macAddress, comment, expiresAt } = validation.data

    // Get host
    const host = await prisma.mikrotikHost.findUnique({ where: { id: hostId } })
    if (!host) {
      return NextResponse.json({ success: false, message: 'Host not found' }, { status: 404 })
    }

    // Get profile if provided
    let profile = null
    if (profileId) {
      profile = await prisma.mikrotikProfile.findUnique({ where: { id: profileId } })
    }

    // Connect to Mikrotik
    const api = createMikrotikAPI({
      host: host.ipAddress,
      user: host.username,
      password: decrypt(host.password),
      port: host.apiPort
    })

    await api.connect()

    // Add user to Mikrotik
    await api.addHotspotUser({
      name: username,
      password,
      profile: profile?.name,
      macAddress,
      comment
    })

    await api.disconnect()

    // Save to database
    const user = await prisma.mikrotikHotspotUser.create({
      data: {
        hostId,
        username,
        password,
        profileId,
        macAddress,
        comment,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        status: 'ACTIVE'
      },
      include: {
        host: { select: { name: true } },
        profile: { select: { name: true } }
      }
    })

    // Log activity
    await prisma.mikrotikLog.create({
      data: {
        hostId,
        type: 'HOTSPOT',
        level: 'INFO',
        message: `Hotspot user created: ${username}`,
        userId: (session.user as any).id
      }
    })

    return NextResponse.json({ success: true, message: 'User created successfully', user }, { status: 201 })
  } catch (error: any) {
    console.error('Create hotspot user error:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to create user', error: error.message },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

/**
 * DELETE /api/mikrotik/hotspot-users
 * Bulk delete hotspot users
 */
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const { userIds } = await req.json()

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json({ success: false, message: 'Invalid user IDs' }, { status: 400 })
    }

    // Delete users
    await prisma.mikrotikHotspotUser.deleteMany({
      where: { id: { in: userIds } }
    })

    // Log activity
    await prisma.mikrotikLog.create({
      data: {
        type: 'HOTSPOT',
        level: 'INFO',
        message: `Bulk deleted ${userIds.length} hotspot users`,
        userId: (session.user as any).id
      }
    })

    return NextResponse.json({ success: true, message: `${userIds.length} users deleted` })
  } catch (error: any) {
    console.error('Bulk delete error:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to delete users', error: error.message },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
