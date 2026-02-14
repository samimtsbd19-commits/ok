/**
 * SKYNITY - Hotspot Portal Packages API
 * Public API for hotspot users to view packages
 */

import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/**
 * GET /api/portal/packages
 * Get active packages for a hotspot portal (by portalPort)
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const portalPort = searchParams.get('port')
    const hostId = searchParams.get('hostId')

    if (!portalPort && !hostId) {
      return NextResponse.json(
        { success: false, message: 'Portal port or host ID required' },
        { status: 400 }
      )
    }

    // Find host by portal port or ID
    let host
    if (portalPort) {
      host = await prisma.mikrotikHost.findFirst({
        where: { portalPort: parseInt(portalPort) }
      })
    } else {
      host = await prisma.mikrotikHost.findUnique({
        where: { id: hostId! }
      })
    }

    if (!host) {
      return NextResponse.json({ success: false, message: 'Host not found' }, { status: 404 })
    }

    // Get active packages
    const packages = await prisma.hotspotPackage.findMany({
      where: {
        hostId: host.id,
        isActive: true
      },
      select: {
        id: true,
        name: true,
        price: true,
        duration: true,
        dataLimit: true,
        speed: true,
        description: true,
        sortOrder: true
      },
      orderBy: [{ sortOrder: 'asc' }, { price: 'asc' }]
    })

    return NextResponse.json({
      success: true,
      host: {
        id: host.id,
        name: host.name,
        portalPort: host.portalPort
      },
      packages
    })
  } catch (error: any) {
    console.error('Get portal packages error:', error)
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}
