/**
 * SKYNITY - Mikrotik Summary Stats Cards
 */

'use client'

// MUI Imports
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import { useTheme } from '@mui/material/styles'

type StatsProps = {
  stats?: {
    totalHosts: number
    onlineHosts: number
    offlineHosts: number
    totalUsers: number
    activeUsers: number
    disabledUsers: number
    totalProfiles: number
    activeSessions: number
  }
}

const MikrotikStats = ({ stats }: StatsProps) => {
  const theme = useTheme()

  const statsData = [
    {
      title: 'Total Hosts',
      value: stats?.totalHosts || 0,
      icon: 'tabler-server',
      color: 'primary'
    },
    {
      title: 'Online Hosts',
      value: stats?.onlineHosts || 0,
      icon: 'tabler-plug-connected',
      color: 'success'
    },
    {
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: 'tabler-users',
      color: 'info'
    },
    {
      title: 'Active Sessions',
      value: stats?.activeSessions || 0,
      icon: 'tabler-wifi',
      color: 'warning'
    }
  ]

  return (
    <Grid container spacing={6}>
      {statsData.map((stat, index) => (
        <Grid key={index} size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent className='flex justify-between items-center'>
              <div>
                <Typography variant='h5' className='font-semibold'>
                  {stat.value}
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  {stat.title}
                </Typography>
              </div>
              <Avatar
                variant='rounded'
                sx={{
                  bgcolor: `${theme.palette[stat.color as keyof typeof theme.palette].main}20`,
                  color: theme.palette[stat.color as keyof typeof theme.palette].main
                }}
              >
                <i className={stat.icon} style={{ fontSize: '1.75rem' }} />
              </Avatar>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  )
}

export default MikrotikStats
