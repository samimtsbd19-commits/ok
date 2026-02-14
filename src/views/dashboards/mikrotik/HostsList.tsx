/**
 * SKYNITY - Mikrotik Hosts List
 */

'use client'

// MUI Imports
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'

type HostsListProps = {
  hosts?: Array<{
    id: string
    name: string
    ipAddress: string
    status: string
    lastSeen: string | null
    isLocked: boolean
    _count: {
      hotspotUsers: number
      activeSessions: number
      profiles: number
    }
  }>
}

const HostsList = ({ hosts }: HostsListProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ONLINE':
        return 'success'
      case 'OFFLINE':
        return 'error'
      case 'ERROR':
        return 'warning'
      default:
        return 'default'
    }
  }

  return (
    <Card>
      <CardHeader title='Mikrotik Hosts' />
      <CardContent>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>IP Address</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Users</TableCell>
                <TableCell>Active</TableCell>
                <TableCell>Profiles</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {hosts?.map(host => (
                <TableRow key={host.id}>
                  <TableCell>
                    <Typography variant='body2' className='font-medium'>
                      {host.name}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant='body2'>{host.ipAddress}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={host.status} color={getStatusColor(host.status)} size='small' variant='tonal' />
                  </TableCell>
                  <TableCell>{host._count.hotspotUsers}</TableCell>
                  <TableCell>{host._count.activeSessions}</TableCell>
                  <TableCell>{host._count.profiles}</TableCell>
                </TableRow>
              ))}
              {(!hosts || hosts.length === 0) && (
                <TableRow>
                  <TableCell colSpan={6} align='center'>
                    <Typography variant='body2' color='text.secondary'>
                      No hosts found. Add a Mikrotik router to get started.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>
    </Card>
  )
}

export default HostsList
