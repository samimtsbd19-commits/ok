/**
 * SKYNITY - Mikrotik Active Sessions API
 * Manage active hotspot sessions
 */

import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/libs/auth'
import { createMikrotikAPI } from '@/libs/mikrotik'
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

/**
 * GET /api/mikrotik/active-sessions
 * Get active hotspot sessions with real-time sync
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const hostId = searchParams.get('hostId')
    const sync = searchParams.get('sync') === 'true'

    if (!hostId) {
      return NextResponse.json({ success: false, message: 'Host ID required' }, { status: 400 })
    }

    // Get host
    const host = await prisma.mikrotikHost.findUnique({ where: { id: hostId } })
    if (!host) {
      return NextResponse.json({ success: false, message: 'Host not found' }, { status: 404 })
    }

    let activeSessions: any[] = []

    if (sync) {
      // Sync from Mikrotik router
      try {
        const api = createMikrotikAPI({
          host: host.ipAddress,
          user: host.username,
          password: decrypt(host.password),
          port: host.apiPort
        })

        await api.connect()
        const activeUsers = await api.getActiveUsers()
        await api.disconnect()

        // Clear old sessions
        await prisma.mikrotikActiveSession.deleteMany({ where: { hostId } })

        // Insert new sessions
        const sessionsData = activeUsers.map((user: any) => ({
          hostId,
          username: user.user || 'unknown',
          macAddress: user['mac-address'],
          ipAddress: user.address,
          loginTime: new Date(),
          uptime: parseInt(user.uptime) || 0,
          bytesIn: BigInt(user['bytes-in'] || 0),
          bytesOut: BigInt(user['bytes-out'] || 0),
          packetsIn: BigInt(user['packets-in'] || 0),
          packetsOut: BigInt(user['packets-out'] || 0)
        }))

        if (sessionsData.length > 0) {
          await prisma.mikrotikActiveSession.createMany({ data: sessionsData })
        }

        // Update host status
        await prisma.mikrotikHost.update({
          where: { id: hostId },
          data: { status: 'ONLINE', lastSeen: new Date() }
        })
      } catch (error) {
        console.error('Sync error:', error)
        // Update host status to ERROR
        await prisma.mikrotikHost.update({
          where: { id: hostId },
          data: { status: 'ERROR' }
        })
      }
    }

    // Get sessions from database
    activeSessions = await prisma.mikrotikActiveSession.findMany({
      where: { hostId },
      orderBy: { loginTime: 'desc' }
    })

    return NextResponse.json({ success: true, sessions: activeSessions, count: activeSessions.length })
  } catch (error: any) {
    console.error('Get active sessions error:', error)
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}

/**
 * DELETE /api/mikrotik/active-sessions
 * Disconnect active user
 */
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const { sessionId, hostId, username } = await req.json()

    if (!hostId) {
      return NextResponse.json({ success: false, message: 'Host ID required' }, { status: 400 })
    }

    // Get host
    const host = await prisma.mikrotikHost.findUnique({ where: { id: hostId } })
    if (!host) {
      return NextResponse.json({ success: false, message: 'Host not found' }, { status: 404 })
    }

    // Connect to Mikrotik and disconnect user
    const api = createMikrotikAPI({
      host: host.ipAddress,
      user: host.username,
      password: decrypt(host.password),
      port: host.apiPort
    })

    await api.connect()

    // Get active users and find the one to disconnect
    const activeUsers = await api.getActiveUsers()
    const userToDisconnect = activeUsers.find((u: any) => u.user === username)

    if (userToDisconnect) {
      await api.removeActiveUser(userToDisconnect['.id'])
    }

    await api.disconnect()

    // Remove from database
    await prisma.mikrotikActiveSession.deleteMany({
      where: { hostId, username }
    })

    // Log
    await prisma.mikrotikLog.create({
      data: {
        hostId,
        type: 'HOTSPOT',
        level: 'INFO',
        message: `User disconnected: ${username}`,
        userId: (session.user as any).id
      }
    })

    return NextResponse.json({ success: true, message: 'User disconnected' })
  } catch (error: any) {
    console.error('Disconnect user error:', error)
    return NextResponse.json({ success: false, message: 'Failed to disconnect user' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}
