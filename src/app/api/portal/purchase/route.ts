/**
 * SKYNITY - Package Purchase API
 * Handle package purchases and user activation
 */

import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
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

const purchaseSchema = z.object({
  packageId: z.string(),
  username: z.string().min(3).max(50),
  password: z.string().min(4).max(50),
  macAddress: z.string().optional(),
  paymentMethod: z.string().optional(),
  transactionId: z.string().optional()
})

/**
 * POST /api/portal/purchase
 * Purchase a package and create hotspot user
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const validation = purchaseSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: 'Validation failed', errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { packageId, username, password, macAddress, paymentMethod, transactionId } = validation.data

    // Get package
    const package_ = await prisma.hotspotPackage.findUnique({
      where: { id: packageId },
      include: {
        host: true,
        profile: true
      }
    })

    if (!package_) {
      return NextResponse.json({ success: false, message: 'Package not found' }, { status: 404 })
    }

    if (!package_.isActive) {
      return NextResponse.json({ success: false, message: 'Package is not available' }, { status: 400 })
    }

    // Check if username already exists
    const existingUser = await prisma.mikrotikHotspotUser.findFirst({
      where: {
        hostId: package_.hostId,
        username
      }
    })

    if (existingUser) {
      return NextResponse.json({ success: false, message: 'Username already exists' }, { status: 409 })
    }

    // Calculate expiry time
    const now = new Date()
    const expiresAt = new Date(now.getTime() + package_.duration * 60 * 60 * 1000)

    // Connect to Mikrotik and create user
    const api = createMikrotikAPI({
      host: package_.host.ipAddress,
      user: package_.host.username,
      password: decrypt(package_.host.password),
      port: package_.host.apiPort
    })

    try {
      await api.connect()

      // Create hotspot user on Mikrotik
      await api.addHotspotUser({
        name: username,
        password,
        profile: package_.profile?.name,
        macAddress,
        comment: `Package: ${package_.name} - Expires: ${expiresAt.toISOString()}`
      })

      await api.disconnect()
    } catch (error) {
      console.error('Mikrotik API error:', error)
      return NextResponse.json(
        { success: false, message: 'Failed to create user on Mikrotik router' },
        { status: 500 }
      )
    }

    // Create database records
    const [hotspotUser, purchase] = await Promise.all([
      // Create hotspot user
      prisma.mikrotikHotspotUser.create({
        data: {
          hostId: package_.hostId,
          profileId: package_.profileId,
          username,
          password,
          macAddress,
          status: 'ACTIVE',
          expiresAt,
          comment: `Purchased package: ${package_.name}`
        }
      }),

      // Record purchase
      prisma.packagePurchase.create({
        data: {
          packageId,
          username,
          macAddress,
          amount: package_.price,
          paymentMethod: paymentMethod || 'CASH',
          transactionId,
          status: 'COMPLETED',
          activatedAt: now,
          expiresAt
        }
      })
    ])

    // Log activity
    await prisma.mikrotikLog.create({
      data: {
        hostId: package_.hostId,
        type: 'HOTSPOT',
        level: 'INFO',
        message: `Package purchased: ${username} - ${package_.name}`,
        details: { packageId, username, amount: package_.price.toString() }
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Package purchased successfully',
      data: {
        username,
        expiresAt,
        package: {
          name: package_.name,
          duration: package_.duration,
          dataLimit: package_.dataLimit,
          speed: package_.speed
        }
      }
    })
  } catch (error: any) {
    console.error('Purchase error:', error)

    if (error.code === 'P2002') {
      return NextResponse.json({ success: false, message: 'Username already exists' }, { status: 409 })
    }

    return NextResponse.json(
      { success: false, message: 'Purchase failed. Please try again.' },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}
