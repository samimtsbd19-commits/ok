/**
 * SKYNITY - Active Sessions Page
 */

'use client'

import { useState, useEffect } from 'react'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import Typography from '@mui/material/Typography'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'

type ActiveSession = {
  id: string
  sessionId: string
  username: string
  ipAddress: string
  macAddress: string
  bytesIn: string
  bytesOut: string
  uptime: string
  idleTime: string | null
  host: { id: string; name: string }
  user: { id: string; username: string } | null
}

type MikrotikHost = {
  id: string
  name: string
}

const ActiveSessionsPage = () => {
  const [sessions, setSessions] = useState<ActiveSession[]>([])
  const [hosts, setHosts] = useState<MikrotikHost[]>([])
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedHost, setSelectedHost] = useState<string>('all')
  const [disconnecting, setDisconnecting] = useState<string | null>(null)

  useEffect(() => {
    fetchHosts()
    fetchSessions()

    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchSessions, 30000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    fetchSessions()
  }, [selectedHost])

  const fetchHosts = async () => {
    try {
      const response = await fetch('/api/mikrotik/hosts')
      const data = await response.json()

      if (response.ok) {
        setHosts(data.hosts || [])
      }
    } catch (err) {
      console.error('Failed to fetch hosts:', err)
    }
  }

  const fetchSessions = async () => {
    try {
      setLoading(true)
      const url =
        selectedHost && selectedHost !== 'all'
          ? `/api/mikrotik/active-sessions?hostId=${selectedHost}`
          : '/api/mikrotik/active-sessions'
      const response = await fetch(url)
      const data = await response.json()

      if (response.ok) {
        setSessions(data.sessions || [])
      } else {
        setError(data.error || 'Failed to fetch sessions')
      }
    } catch (err) {
      setError('Failed to fetch sessions')
    } finally {
      setLoading(false)
    }
  }

  const handleSync = async () => {
    try {
      setSyncing(true)
      const response = await fetch('/api/mikrotik/active-sessions/sync', {
        method: 'POST'
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess('Sessions synced successfully')
        fetchSessions()
      } else {
        setError(data.error || 'Failed to sync sessions')
      }
    } catch (err) {
      setError('Failed to sync sessions')
    } finally {
      setSyncing(false)
    }
  }

  const handleDisconnect = async (sessionId: string, hostId: string) => {
    if (!confirm('Are you sure you want to disconnect this user?')) return

    try {
      setDisconnecting(sessionId)
      const response = await fetch(`/api/mikrotik/active-sessions/disconnect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, hostId })
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess('User disconnected successfully')
        fetchSessions()
      } else {
        setError(data.error || 'Failed to disconnect user')
      }
    } catch (err) {
      setError('Failed to disconnect user')
    } finally {
      setDisconnecting(null)
    }
  }

  const formatBytes = (bytes: string) => {
    const num = Number(bytes)

    if (!num) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(num) / Math.log(k))

    return `${(num / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
  }

  const formatUptime = (uptime: string) => {
    // Uptime format from Mikrotik: "1h2m3s" or similar
    return uptime || '0s'
  }

  return (
    <div className='flex flex-col gap-4'>
      {error && (
        <Alert severity='error' onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity='success' onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      <Card>
        <CardHeader
          title={`Active Sessions (${sessions.length})`}
          action={
            <div className='flex gap-4 items-center'>
              <FormControl size='small' sx={{ minWidth: 200 }}>
                <InputLabel>Filter by Host</InputLabel>
                <Select value={selectedHost} label='Filter by Host' onChange={e => setSelectedHost(e.target.value)}>
                  <MenuItem value='all'>All Hosts</MenuItem>
                  {hosts.map(host => (
                    <MenuItem key={host.id} value={host.id}>
                      {host.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button
                variant='outlined'
                startIcon={syncing ? <CircularProgress size={20} /> : <i className='tabler-refresh' />}
                onClick={handleSync}
                disabled={syncing}
              >
                Sync All
              </Button>
              <Button variant='contained' startIcon={<i className='tabler-reload' />} onClick={fetchSessions}>
                Refresh
              </Button>
            </div>
          }
        />
        <CardContent>
          {loading ? (
            <div className='flex justify-center items-center py-8'>
              <CircularProgress />
            </div>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Username</TableCell>
                    <TableCell>Host</TableCell>
                    <TableCell>IP Address</TableCell>
                    <TableCell>MAC Address</TableCell>
                    <TableCell>Downloaded</TableCell>
                    <TableCell>Uploaded</TableCell>
                    <TableCell>Uptime</TableCell>
                    <TableCell>Idle Time</TableCell>
                    <TableCell align='right'>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {sessions.map(session => (
                    <TableRow key={session.id}>
                      <TableCell>
                        <Typography variant='body2' className='font-medium'>
                          {session.username}
                        </Typography>
                      </TableCell>
                      <TableCell>{session.host.name}</TableCell>
                      <TableCell>{session.ipAddress}</TableCell>
                      <TableCell>
                        <Typography variant='body2' className='font-mono text-xs'>
                          {session.macAddress}
                        </Typography>
                      </TableCell>
                      <TableCell>{formatBytes(session.bytesOut)}</TableCell>
                      <TableCell>{formatBytes(session.bytesIn)}</TableCell>
                      <TableCell>{formatUptime(session.uptime)}</TableCell>
                      <TableCell>{session.idleTime ? formatUptime(session.idleTime) : '-'}</TableCell>
                      <TableCell align='right'>
                        <IconButton
                          size='small'
                          color='error'
                          onClick={() => handleDisconnect(session.sessionId, session.host.id)}
                          disabled={disconnecting === session.sessionId}
                        >
                          {disconnecting === session.sessionId ? (
                            <CircularProgress size={20} />
                          ) : (
                            <i className='tabler-logout' />
                          )}
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {sessions.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9} align='center'>
                        <Typography variant='body2' color='text.secondary'>
                          No active sessions
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ActiveSessionsPage
