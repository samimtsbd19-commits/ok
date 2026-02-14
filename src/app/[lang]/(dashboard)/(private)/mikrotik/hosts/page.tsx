/**
 * SKYNITY - Mikrotik Hosts Management Page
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
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import TextField from '@mui/material/TextField'
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'

type MikrotikHost = {
  id: string
  name: string
  ipAddress: string
  username: string
  apiPort: number
  portalPort: number | null
  status: string
  isLocked: boolean
  lastSeen: string | null
  _count: {
    hotspotUsers: number
    activeSessions: number
    profiles: number
  }
}

const MikrotikHostsPage = () => {
  const [hosts, setHosts] = useState<MikrotikHost[]>([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [editingHost, setEditingHost] = useState<MikrotikHost | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [testingConnection, setTestingConnection] = useState<string | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    ipAddress: '',
    username: '',
    password: '',
    apiPort: 8728,
    portalPort: 8080
  })

  useEffect(() => {
    fetchHosts()
  }, [])

  const fetchHosts = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/mikrotik/hosts')
      const data = await response.json()

      if (response.ok) {
        setHosts(data.hosts || [])
      } else {
        setError(data.error || 'Failed to fetch hosts')
      }
    } catch (err) {
      setError('Failed to fetch hosts')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (host?: MikrotikHost) => {
    if (host) {
      setEditingHost(host)
      setFormData({
        name: host.name,
        ipAddress: host.ipAddress,
        username: host.username,
        password: '',
        apiPort: host.apiPort,
        portalPort: host.portalPort || 8080
      })
    } else {
      setEditingHost(null)
      setFormData({
        name: '',
        ipAddress: '',
        username: '',
        password: '',
        apiPort: 8728,
        portalPort: 8080
      })
    }

    setOpenDialog(true)
    setError('')
    setSuccess('')
  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setEditingHost(null)
    setError('')
    setSuccess('')
  }

  const handleSubmit = async () => {
    try {
      const url = editingHost ? `/api/mikrotik/hosts?id=${editingHost.id}` : '/api/mikrotik/hosts'
      const method = editingHost ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(editingHost ? 'Host updated successfully' : 'Host added successfully')
        handleCloseDialog()
        fetchHosts()
      } else {
        setError(data.error || 'Failed to save host')
      }
    } catch (err) {
      setError('Failed to save host')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this host?')) return

    try {
      const response = await fetch(`/api/mikrotik/hosts?id=${id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess('Host deleted successfully')
        fetchHosts()
      } else {
        setError(data.error || 'Failed to delete host')
      }
    } catch (err) {
      setError('Failed to delete host')
    }
  }

  const handleTestConnection = async (id: string) => {
    try {
      setTestingConnection(id)
      const response = await fetch(`/api/mikrotik/hosts/test?id=${id}`)
      const data = await response.json()

      if (response.ok && data.success) {
        setSuccess('Connection successful!')
        fetchHosts()
      } else {
        setError(data.error || 'Connection failed')
      }
    } catch (err) {
      setError('Connection test failed')
    } finally {
      setTestingConnection(null)
    }
  }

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
          title='Mikrotik Hosts'
          action={
            <Button variant='contained' startIcon={<i className='tabler-plus' />} onClick={() => handleOpenDialog()}>
              Add Host
            </Button>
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
                    <TableCell>Name</TableCell>
                    <TableCell>IP Address</TableCell>
                    <TableCell>Portal Port</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Users</TableCell>
                    <TableCell>Active</TableCell>
                    <TableCell>Profiles</TableCell>
                    <TableCell align='right'>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {hosts.map(host => (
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
                        <Typography variant='body2'>{host.portalPort || 'N/A'}</Typography>
                      </TableCell>
                      <TableCell>
                        <Chip label={host.status} color={getStatusColor(host.status)} size='small' variant='tonal' />
                      </TableCell>
                      <TableCell>{host._count.hotspotUsers}</TableCell>
                      <TableCell>{host._count.activeSessions}</TableCell>
                      <TableCell>{host._count.profiles}</TableCell>
                      <TableCell align='right'>
                        <IconButton
                          size='small'
                          color='primary'
                          onClick={() => handleTestConnection(host.id)}
                          disabled={testingConnection === host.id}
                        >
                          {testingConnection === host.id ? (
                            <CircularProgress size={20} />
                          ) : (
                            <i className='tabler-plug-connected' />
                          )}
                        </IconButton>
                        <IconButton size='small' color='primary' onClick={() => handleOpenDialog(host)}>
                          <i className='tabler-edit' />
                        </IconButton>
                        <IconButton size='small' color='error' onClick={() => handleDelete(host.id)}>
                          <i className='tabler-trash' />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {hosts.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} align='center'>
                        <Typography variant='body2' color='text.secondary'>
                          No hosts found. Add a Mikrotik router to get started.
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

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth='sm' fullWidth>
        <DialogTitle>{editingHost ? 'Edit Host' : 'Add New Host'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={4} className='mt-2'>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label='Host Name'
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label='IP Address'
                value={formData.ipAddress}
                onChange={e => setFormData({ ...formData, ipAddress: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label='Username'
                value={formData.username}
                onChange={e => setFormData({ ...formData, username: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type='password'
                label='Password'
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                required={!editingHost}
                placeholder={editingHost ? 'Leave blank to keep current' : ''}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type='number'
                label='API Port'
                value={formData.apiPort}
                onChange={e => setFormData({ ...formData, apiPort: parseInt(e.target.value) })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type='number'
                label='Portal Port'
                value={formData.portalPort}
                onChange={e => setFormData({ ...formData, portalPort: parseInt(e.target.value) })}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button variant='contained' onClick={handleSubmit}>
            {editingHost ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default MikrotikHostsPage
