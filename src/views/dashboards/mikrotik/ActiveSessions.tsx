/**
 * SKYNITY - Active Sessions Summary Card
 */

'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import { useTheme } from '@mui/material/styles'

type ActiveSessionsProps = {
  count?: number
}

const ActiveSessions = ({ count = 0 }: ActiveSessionsProps) => {
  const theme = useTheme()

  return (
    <Card>
      <CardContent className='flex flex-col gap-4 items-center'>
        <Avatar
          variant='rounded'
          sx={{
            width: 80,
            height: 80,
            bgcolor: `${theme.palette.success.main}20`,
            color: theme.palette.success.main
          }}
        >
          <i className='tabler-wifi' style={{ fontSize: '3rem' }} />
        </Avatar>
        <div className='text-center'>
          <Typography variant='h3' className='font-bold'>
            {count}
          </Typography>
          <Typography variant='body1' color='text.secondary'>
            Active Hotspot Sessions
          </Typography>
        </div>
        <Typography variant='body2' color='text.secondary' className='text-center'>
          Users currently connected to WiFi
        </Typography>
      </CardContent>
    </Card>
  )
}

export default ActiveSessions
