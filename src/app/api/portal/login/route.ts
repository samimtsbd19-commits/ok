/**
 * SKYNITY - Hotspot Portal Login API
 * Authenticate hotspot users
 */

import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/**
 * POST /api/portal/login
 * Login hotspot user
 */
export async function POST(req: NextRequest) {
  try {
    const { username, password, hostId } = await req.json()

    if (!username || !password || !hostId) {
      return NextResponse.json(
        { success: false, message: 'Username, password, and host ID required' },
        { status: 400 }
      )
    }

    // Find user
    const user = await prisma.mikrotikHotspotUser.findFirst({
      where: {
        hostId,
        username,
        password // In production, use password hashing
      },
      include: {
        host: { select: { name: true, ipAddress: true } },
        profile: { select: { name: true, rateLimit: true, sessionTimeout: true } }
      }
    })

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Invalid username or password' },
        { status: 401 }
      )
    }

    // Check if user is active
    if (user.status !== 'ACTIVE') {
      return NextResponse.json(
        { success: false, message: 'Account is disabled' },
        { status: 403 }
      )
    }

    // Check if expired
    if (user.expiresAt && user.expiresAt < new Date()) {
      // Update status to expired
      await prisma.mikrotikHotspotUser.update({
        where: { id: user.id },
        data: { status: 'EXPIRED' }
      })

      return NextResponse.json(
        { success: false, message: 'Account has expired. Please purchase a new package.' },
        { status: 403 }
      )
    }

    // Return user data
    const { password: _, ...userData } = user

    return NextResponse.json({
      success: true,
      message: 'Login successful',
      user: userData
    })
  } catch (error: any) {
    console.error('Portal login error:', error)
    return NextResponse.json({ success: false, message: 'Login failed' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}
