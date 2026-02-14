/**
 * SKYNITY - Mikrotik Dashboard API
 * Get dashboard statistics
 */

import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/libs/auth'

const prisma = new PrismaClient()

/**
 * GET /api/mikrotik/dashboard
 * Get dashboard statistics
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const hostId = searchParams.get('hostId')

    const where: any = hostId ? { hostId } : {}

    // Get statistics
    const [
      totalHosts,
      onlineHosts,
      totalUsers,
      activeUsers,
      disabledUsers,
      totalProfiles,
      activeSessions,
      recentLogs
    ] = await Promise.all([
      prisma.mikrotikHost.count(),
      prisma.mikrotikHost.count({ where: { status: 'ONLINE' } }),
      prisma.mikrotikHotspotUser.count(hostId ? { where } : {}),
      prisma.mikrotikHotspotUser.count({ where: { ...where, status: 'ACTIVE' } }),
      prisma.mikrotikHotspotUser.count({ where: { ...where, status: 'DISABLED' } }),
      prisma.mikrotikProfile.count(hostId ? { where } : {}),
      prisma.mikrotikActiveSession.count(hostId ? { where } : {}),
      prisma.mikrotikLog.findMany({
        where: hostId ? { hostId } : {},
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          host: { select: { name: true } },
          user: { select: { name: true, email: true } }
        }
      })
    ])

    // Get hosts with stats
    const hosts = await prisma.mikrotikHost.findMany({
      select: {
        id: true,
        name: true,
        ipAddress: true,
        status: true,
        lastSeen: true,
        isLocked: true,
        _count: {
          select: {
            hotspotUsers: true,
            activeSessions: true,
            profiles: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    // Get user growth data (last 7 days)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const userGrowth = await prisma.mikrotikHotspotUser.groupBy({
      by: ['createdAt'],
      where: {
        ...where,
        createdAt: { gte: sevenDaysAgo }
      },
      _count: true
    })

    // Get top users by data usage
    const topUsersByData = await prisma.mikrotikHotspotUser.findMany({
      where,
      select: {
        username: true,
        bytesIn: true,
        bytesOut: true,
        uptime: true
      },
      orderBy: { bytesOut: 'desc' },
      take: 10
    })

    const stats = {
      summary: {
        totalHosts,
        onlineHosts,
        offlineHosts: totalHosts - onlineHosts,
        totalUsers,
        activeUsers,
        disabledUsers,
        totalProfiles,
        activeSessions
      },
      hosts,
      recentLogs,
      userGrowth,
      topUsersByData
    }

    return NextResponse.json({ success: true, stats })
  } catch (error: any) {
    console.error('Get dashboard stats error:', error)
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}
