/**
 * SKYNITY - Recent Activity Logs
 */

'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Timeline from '@mui/lab/Timeline'
import TimelineItem from '@mui/lab/TimelineItem'
import TimelineSeparator from '@mui/lab/TimelineSeparator'
import TimelineConnector from '@mui/lab/TimelineConnector'
import TimelineContent from '@mui/lab/TimelineContent'
import TimelineDot from '@mui/lab/TimelineDot'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'

type Log = {
  id: string
  type: string
  level: string
  message: string
  createdAt: string
  host?: { name: string }
  user?: { name: string; email: string }
}

type RecentActivityProps = {
  logs?: Log[]
}

const RecentActivity = ({ logs }: RecentActivityProps) => {
  const getLevelColor = (level: string) => {
    switch (level) {
      case 'INFO':
        return 'info'
      case 'WARNING':
        return 'warning'
      case 'ERROR':
        return 'error'
      case 'CRITICAL':
        return 'error'
      default:
        return 'default'
    }
  }

  return (
    <Card>
      <CardHeader title='Recent Activity' />
      <CardContent>
        <Timeline>
          {logs?.slice(0, 10).map((log, index) => (
            <TimelineItem key={log.id}>
              <TimelineSeparator>
                <TimelineDot color={getLevelColor(log.level)} />
                {index < logs.length - 1 && <TimelineConnector />}
              </TimelineSeparator>
              <TimelineContent>
                <div className='flex justify-between items-start mb-2'>
                  <Typography variant='body2' className='font-medium'>
                    {log.message}
                  </Typography>
                  <Chip label={log.level} size='small' color={getLevelColor(log.level)} variant='tonal' />
                </div>
                <Typography variant='caption' color='text.secondary'>
                  {log.host?.name && `Host: ${log.host.name} • `}
                  {log.user?.name && `User: ${log.user.name} • `}
                  {new Date(log.createdAt).toLocaleString()}
                </Typography>
              </TimelineContent>
            </TimelineItem>
          ))}
          {(!logs || logs.length === 0) && (
            <TimelineItem>
              <TimelineSeparator>
                <TimelineDot color='default' />
              </TimelineSeparator>
              <TimelineContent>
                <Typography variant='body2' color='text.secondary'>
                  No recent activity
                </Typography>
              </TimelineContent>
            </TimelineItem>
          )}
        </Timeline>
      </CardContent>
    </Card>
  )
}

export default RecentActivity
