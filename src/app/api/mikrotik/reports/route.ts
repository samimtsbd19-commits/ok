/**
 * SKYNITY - Mikrotik Reports API
 * Generate and export reports
 */

import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/libs/auth'

const prisma = new PrismaClient()

/**
 * GET /api/mikrotik/reports
 * Generate report data
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const reportType = searchParams.get('type') // users, sessions, logs, usage
    const hostId = searchParams.get('hostId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const format = searchParams.get('format') // json, csv, xlsx

    const dateFilter: any = {}
    if (startDate) dateFilter.gte = new Date(startDate)
    if (endDate) dateFilter.lte = new Date(endDate)

    let reportData: any = {}

    switch (reportType) {
      case 'users':
        // Hotspot users report
        const usersWhere: any = {}
        if (hostId) usersWhere.hostId = hostId
        if (Object.keys(dateFilter).length > 0) usersWhere.createdAt = dateFilter

        reportData.users = await prisma.mikrotikHotspotUser.findMany({
          where: usersWhere,
          include: {
            host: { select: { name: true, ipAddress: true } },
            profile: { select: { name: true, rateLimit: true } }
          },
          orderBy: { createdAt: 'desc' }
        })
        break

      case 'sessions':
        // Active sessions report
        const sessionsWhere: any = {}
        if (hostId) sessionsWhere.hostId = hostId
        if (Object.keys(dateFilter).length > 0) sessionsWhere.loginTime = dateFilter

        reportData.sessions = await prisma.mikrotikActiveSession.findMany({
          where: sessionsWhere,
          include: {
            host: { select: { name: true, ipAddress: true } }
          },
          orderBy: { loginTime: 'desc' }
        })
        break

      case 'logs':
        // Logs report
        const logsWhere: any = {}
        if (hostId) logsWhere.hostId = hostId
        if (Object.keys(dateFilter).length > 0) logsWhere.createdAt = dateFilter

        reportData.logs = await prisma.mikrotikLog.findMany({
          where: logsWhere,
          include: {
            host: { select: { name: true } },
            user: { select: { name: true, email: true } }
          },
          orderBy: { createdAt: 'desc' },
          take: 1000 // Limit for performance
        })
        break

      case 'usage':
        // Data usage report
        const usageWhere: any = {}
        if (hostId) usageWhere.hostId = hostId
        if (Object.keys(dateFilter).length > 0) usageWhere.createdAt = dateFilter

        const usageData = await prisma.mikrotikHotspotUser.findMany({
          where: {
            ...usageWhere,
            OR: [{ bytesIn: { gt: 0 } }, { bytesOut: { gt: 0 } }]
          },
          select: {
            username: true,
            bytesIn: true,
            bytesOut: true,
            uptime: true,
            createdAt: true,
            host: { select: { name: true } },
            profile: { select: { name: true } }
          },
          orderBy: { bytesOut: 'desc' }
        })

        reportData.usage = usageData.map(u => ({
          ...u,
          totalBytes: Number(u.bytesIn || 0) + Number(u.bytesOut || 0),
          bytesIn: Number(u.bytesIn || 0),
          bytesOut: Number(u.bytesOut || 0)
        }))
        break

      default:
        return NextResponse.json({ success: false, message: 'Invalid report type' }, { status: 400 })
    }

    // Handle format export
    if (format === 'csv') {
      return generateCSV(reportData, reportType)
    } else if (format === 'xlsx') {
      return generateXLSX(reportData, reportType)
    }

    return NextResponse.json({ success: true, report: reportData })
  } catch (error: any) {
    console.error('Generate report error:', error)
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 })
  } finally {
    await prisma.$disconnect()
  }
}

/**
 * Generate CSV export
 */
function generateCSV(data: any, type: string): NextResponse {
  const dataArray = data[type] || []
  if (dataArray.length === 0) {
    return NextResponse.json({ success: false, message: 'No data to export' }, { status: 400 })
  }

  // Get headers from first item
  const headers = Object.keys(dataArray[0]).filter(k => typeof dataArray[0][k] !== 'object')

  // Create CSV
  let csv = headers.join(',') + '\n'

  dataArray.forEach((item: any) => {
    const row = headers.map(header => {
      let value = item[header]
      if (value === null || value === undefined) return ''
      if (typeof value === 'string' && value.includes(',')) value = `"${value}"`
      return value
    })
    csv += row.join(',') + '\n'
  })

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="${type}-report-${Date.now()}.csv"`
    }
  })
}

/**
 * Generate XLSX export
 */
function generateXLSX(data: any, type: string): NextResponse {
  // For XLSX, return CSV for now (can be enhanced with xlsx library)
  // TODO: Implement proper XLSX generation with 'xlsx' package
  return generateCSV(data, type)
}
