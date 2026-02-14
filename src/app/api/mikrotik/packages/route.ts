/**
 * SKYNITY - Hotspot Packages API
 * Manage pricing packages for hotspot users
 */

import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/libs/auth'
import { z } from 'zod'

const prisma = new PrismaClient()

const createPackageSchema = z.object({
  hostId: z.string(),
  name: z.string().min(1),
  price: z.number().positive(),
  duration: z.number().positive(), // in hours
  dataLimit: z.string().optional(),
  speed: z.string().optional(),
  profileId: z.string().optional(),
  description: z.string().optional(),
  sortOrder: z.number().optional().default(0)
})

/**
 * GET /api/mikrotik/packages
 * Get all packages
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const hostId = searchParams.get('hostId')
    const isActive = searchParams.get('isActive')

    const where: any = {}
    if (hostId) where.hostId = hostId
    if (isActive !== null) where.isActive = isActive === 'true'

    const packages = await prisma.hotspotPackage.findMany({
      where,
      include: {
        host: { select: { name: true, ipAddress: true, portalPort: true } },
        profile: { select: { name: true, rateLimit: true } },
        _count: { select: { purchases: true } }
      },
      orderBy: [{ sortOrder: 'asc' }, { price: 'asc' }]
    })

    return NextResponse.json({ success: true, packages })
  } catch (error: any) {
    console.error('Get packages error:', error)
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}

/**
 * POST /api/mikrotik/packages
 * Create new package
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const validation = createPackageSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: 'Validation failed', errors: validation.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const data = validation.data

    // Create package
    const package_ = await prisma.hotspotPackage.create({
      data: {
        ...data,
        price: data.price
      },
      include: {
        host: { select: { name: true } },
        profile: { select: { name: true } }
      }
    })

    // Log activity
    await prisma.mikrotikLog.create({
      data: {
        hostId: data.hostId,
        type: 'SYSTEM',
        level: 'INFO',
        message: `Package created: ${data.name}`,
        userId: (session.user as any).id
      }
    })

    return NextResponse.json({ success: true, message: 'Package created', package: package_ }, { status: 201 })
  } catch (error: any) {
    console.error('Create package error:', error)
    return NextResponse.json({ success: false, message: 'Failed to create package' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}

/**
 * PUT /api/mikrotik/packages
 * Update package
 */
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const { id, ...updates } = await req.json()

    if (!id) {
      return NextResponse.json({ success: false, message: 'Package ID required' }, { status: 400 })
    }

    const package_ = await prisma.hotspotPackage.update({
      where: { id },
      data: updates,
      include: {
        host: { select: { name: true } }
      }
    })

    return NextResponse.json({ success: true, message: 'Package updated', package: package_ })
  } catch (error: any) {
    console.error('Update package error:', error)
    return NextResponse.json({ success: false, message: 'Failed to update package' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}

/**
 * DELETE /api/mikrotik/packages
 * Delete package
 */
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await req.json()

    if (!id) {
      return NextResponse.json({ success: false, message: 'Package ID required' }, { status: 400 })
    }

    await prisma.hotspotPackage.delete({ where: { id } })

    return NextResponse.json({ success: true, message: 'Package deleted' })
  } catch (error: any) {
    console.error('Delete package error:', error)
    return NextResponse.json({ success: false, message: 'Failed to delete package' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}
