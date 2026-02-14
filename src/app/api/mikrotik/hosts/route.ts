/**
 * SKYNITY - Mikrotik Hosts API
 * Manage Mikrotik router connections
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

function encrypt(text: string): string {
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32)), iv)
  let encrypted = cipher.update(text)

  encrypted = Buffer.concat([encrypted, cipher.final()])

  return iv.toString('hex') + ':' + encrypted.toString('hex')
}

function decrypt(text: string): string {
  const parts = text.split(':')
  const iv = Buffer.from(parts.shift()!, 'hex')
  const encryptedText = Buffer.from(parts.join(':'), 'hex')
  const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY.padEnd(32, '0').slice(0, 32)), iv)
  let decrypted = decipher.update(encryptedText)

  decrypted = Buffer.concat([decrypted, decipher.final()])

  return decrypted.toString()
}

const createHostSchema = z.object({
  name: z.string().min(1),
  ipAddress: z.string().ip(),
  username: z.string().min(1),
  password: z.string().min(1),
  apiPort: z.number().optional().default(8728)
})

/**
 * GET /api/mikrotik/hosts
 * Get all Mikrotik hosts
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const hosts = await prisma.mikrotikHost.findMany({
      select: {
        id: true,
        name: true,
        ipAddress: true,
        username: true,
        apiPort: true,
        status: true,
        isLocked: true,
        lastSeen: true,
        createdAt: true,
        updatedAt: true,
        creator: {
          select: {
            name: true,
            email: true
          }
        },
        _count: {
          select: {
            hotspotUsers: true,
            profiles: true,
            activeSessions: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ success: true, hosts })
  } catch (error: any) {
    console.error('Get hosts error:', error)

    return NextResponse.json(
      { success: false, message: 'Internal server error', error: error.message },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

/**
 * POST /api/mikrotik/hosts
 * Create new Mikrotik host
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const validation = createHostSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: 'Validation failed', errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { name, ipAddress, username, password, apiPort } = validation.data

    // Test connection
    const api = createMikrotikAPI({
      host: ipAddress,
      user: username,
      password,
      port: apiPort
    })

    const isConnected = await api.testConnection()

    if (!isConnected) {
      return NextResponse.json(
        { success: false, message: 'Failed to connect to Mikrotik router. Please check credentials.' },
        { status: 400 }
      )
    }

    // Encrypt password
    const encryptedPassword = encrypt(password)

    // Create host
    const host = await prisma.mikrotikHost.create({
      data: {
        name,
        ipAddress,
        username,
        password: encryptedPassword,
        apiPort,
        status: 'ONLINE',
        lastSeen: new Date(),
        createdBy: (session.user as any).id
      },
      include: {
        creator: {
          select: {
            name: true,
            email: true
          }
        }
      }
    })

    return NextResponse.json({ success: true, message: 'Host added successfully', host }, { status: 201 })
  } catch (error: any) {
    console.error('Create host error:', error)

    if (error.code === 'P2002') {
      return NextResponse.json(
        { success: false, message: 'A host with this IP address already exists' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { success: false, message: 'Internal server error', error: error.message },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
