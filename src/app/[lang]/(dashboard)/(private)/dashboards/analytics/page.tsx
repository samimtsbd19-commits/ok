/**
 * SKYNITY - Mikrotik Management Dashboard
 * Replaces Analytics Dashboard
 */

// MUI Imports
import Grid from '@mui/material/Grid'

// Component Imports
import MikrotikStats from '@views/dashboards/mikrotik/MikrotikStats'
import HostsList from '@views/dashboards/mikrotik/HostsList'
import ActiveSessions from '@views/dashboards/mikrotik/ActiveSessions'
import RecentActivity from '@views/dashboards/mikrotik/RecentActivity'
import DataUsageChart from '@views/dashboards/mikrotik/DataUsageChart'
import TopUsers from '@views/dashboards/mikrotik/TopUsers'

const MikrotikDashboard = async () => {
  // Fetch dashboard data
  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/mikrotik/dashboard`, {
    cache: 'no-store'
  })

  const { stats } = await res.json()

  return (
    <Grid container spacing={6}>
      {/* Summary Stats */}
      <Grid size={{ xs: 12 }}>
        <MikrotikStats stats={stats?.summary} />
      </Grid>

      {/* Hosts List */}
      <Grid size={{ xs: 12, lg: 8 }}>
        <HostsList hosts={stats?.hosts} />
      </Grid>

      {/* Active Sessions Summary */}
      <Grid size={{ xs: 12, lg: 4 }}>
        <ActiveSessions count={stats?.summary?.activeSessions} />
      </Grid>

      {/* Data Usage Chart */}
      <Grid size={{ xs: 12, md: 6 }}>
        <DataUsageChart data={stats?.topUsersByData} />
      </Grid>

      {/* Top Users */}
      <Grid size={{ xs: 12, md: 6 }}>
        <TopUsers users={stats?.topUsersByData} />
      </Grid>

      {/* Recent Activity Logs */}
      <Grid size={{ xs: 12 }}>
        <RecentActivity logs={stats?.recentLogs} />
      </Grid>
    </Grid>
  )
}

export default MikrotikDashboard
