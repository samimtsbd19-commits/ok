/**
 * SKYNITY - Hotspot Users Management Page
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
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'

type HotspotUser = {
  id: string
  username: string
  macAddress: string | null
  status: string
  bytesIn: string
  bytesOut: string
  uptime: string | null
  lastSeen: string | null
  expiresAt: string | null
  host: { id: string; name: string }
  profile: { id: string; name: string } | null
}

type MikrotikHost = {
  id: string
  name: string
}

type Profile = {
  id: string
  name: string
}

const HotspotUsersPage = () => {
  const [users, setUsers] = useState<HotspotUser[]>([])
  const [hosts, setHosts] = useState<MikrotikHost[]>([])
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [editingUser, setEditingUser] = useState<HotspotUser | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedHost, setSelectedHost] = useState<string>('all')

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    macAddress: '',
    hostId: '',
    profileId: '',
    expiresAt: ''
  })

  useEffect(() => {
    fetchHosts()
    fetchUsers()
  }, [])

  useEffect(() => {
    if (selectedHost && selectedHost !== 'all') {
      fetchProfiles(selectedHost)
    }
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

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const url = selectedHost && selectedHost !== 'all' ? `/api/mikrotik/hotspot-users?hostId=${selectedHost}` : '/api/mikrotik/hotspot-users'
      const response = await fetch(url)
      const data = await response.json()

      if (response.ok) {
        setUsers(data.users || [])
      } else {
        setError(data.error || 'Failed to fetch users')
      }
    } catch (err) {
      setError('Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }

  const fetchProfiles = async (hostId: string) => {
    try {
      const response = await fetch(`/api/mikrotik/profiles?hostId=${hostId}`)
      const data = await response.json()

      if (response.ok) {
        setProfiles(data.profiles || [])
      }
    } catch (err) {
      console.error('Failed to fetch profiles:', err)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [selectedHost])

  const handleOpenDialog = (user?: HotspotUser) => {
    if (user) {
      setEditingUser(user)
      setFormData({
        username: user.username,
        password: '',
        macAddress: user.macAddress || '',
        hostId: user.host.id,
        profileId: user.profile?.id || '',
        expiresAt: user.expiresAt ? new Date(user.expiresAt).toISOString().split('T')[0] : ''
      })
      fetchProfiles(user.host.id)
    } else {
      setEditingUser(null)
      setFormData({
        username: '',
        password: '',
        macAddress: '',
        hostId: hosts[0]?.id || '',
        profileId: '',
        expiresAt: ''
      })

      if (hosts[0]?.id) {
        fetchProfiles(hosts[0].id)
      }
    }

    setOpenDialog(true)
    setError('')
    setSuccess('')
  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setEditingUser(null)
    setError('')
    setSuccess('')
  }

  const handleSubmit = async () => {
    try {
      const url = editingUser ? `/api/mikrotik/hotspot-users?id=${editingUser.id}` : '/api/mikrotik/hotspot-users'
      const method = editingUser ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(editingUser ? 'User updated successfully' : 'User created successfully')
        handleCloseDialog()
        fetchUsers()
      } else {
        setError(data.error || 'Failed to save user')
      }
    } catch (err) {
      setError('Failed to save user')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return

    try {
      const response = await fetch(`/api/mikrotik/hotspot-users?id=${id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess('User deleted successfully')
        fetchUsers()
      } else {
        setError(data.error || 'Failed to delete user')
      }
    } catch (err) {
      setError('Failed to delete user')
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

  const getStatusColor = (status: string) => {
    return status === 'ACTIVE' ? 'success' : 'default'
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
          title='Hotspot Users'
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
              <Button variant='contained' startIcon={<i className='tabler-plus' />} onClick={() => handleOpenDialog()}>
                Add User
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
                    <TableCell>Profile</TableCell>
                    <TableCell>MAC Address</TableCell>
                    <TableCell>Downloaded</TableCell>
                    <TableCell>Uploaded</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Expires</TableCell>
                    <TableCell align='right'>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map(user => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <Typography variant='body2' className='font-medium'>
                          {user.username}
                        </Typography>
                      </TableCell>
                      <TableCell>{user.host.name}</TableCell>
                      <TableCell>{user.profile?.name || 'N/A'}</TableCell>
                      <TableCell>{user.macAddress || 'N/A'}</TableCell>
                      <TableCell>{formatBytes(user.bytesOut)}</TableCell>
                      <TableCell>{formatBytes(user.bytesIn)}</TableCell>
                      <TableCell>
                        <Chip label={user.status} color={getStatusColor(user.status)} size='small' variant='tonal' />
                      </TableCell>
                      <TableCell>
                        {user.expiresAt ? new Date(user.expiresAt).toLocaleDateString() : 'Never'}
                      </TableCell>
                      <TableCell align='right'>
                        <IconButton size='small' color='primary' onClick={() => handleOpenDialog(user)}>
                          <i className='tabler-edit' />
                        </IconButton>
                        <IconButton size='small' color='error' onClick={() => handleDelete(user.id)}>
                          <i className='tabler-trash' />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {users.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9} align='center'>
                        <Typography variant='body2' color='text.secondary'>
                          No users found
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
        <DialogTitle>{editingUser ? 'Edit User' : 'Add New User'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={4} className='mt-2'>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Mikrotik Host</InputLabel>
                <Select
                  value={formData.hostId}
                  label='Mikrotik Host'
                  onChange={e => {
                    setFormData({ ...formData, hostId: e.target.value, profileId: '' })
                    fetchProfiles(e.target.value)
                  }}
                >
                  {hosts.map(host => (
                    <MenuItem key={host.id} value={host.id}>
                      {host.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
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
                required={!editingUser}
                placeholder={editingUser ? 'Leave blank to keep current' : ''}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>User Profile</InputLabel>
                <Select
                  value={formData.profileId}
                  label='User Profile'
                  onChange={e => setFormData({ ...formData, profileId: e.target.value })}
                >
                  <MenuItem value=''>None</MenuItem>
                  {profiles.map(profile => (
                    <MenuItem key={profile.id} value={profile.id}>
                      {profile.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label='MAC Address (Optional)'
                value={formData.macAddress}
                onChange={e => setFormData({ ...formData, macAddress: e.target.value })}
                placeholder='00:00:00:00:00:00'
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                type='date'
                label='Expires At (Optional)'
                value={formData.expiresAt}
                onChange={e => setFormData({ ...formData, expiresAt: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button variant='contained' onClick={handleSubmit}>
            {editingUser ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default HotspotUsersPage
