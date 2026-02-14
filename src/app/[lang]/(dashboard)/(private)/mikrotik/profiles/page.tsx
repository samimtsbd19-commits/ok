/**
 * SKYNITY - User Profiles Management Page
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

type Profile = {
  id: string
  name: string
  sharedUsers: number
  rateLimit: string | null
  sessionTimeout: string | null
  idleTimeout: string | null
  keepaliveTimeout: string | null
  statusAutorefresh: string | null
  transparentProxy: boolean
  host: { id: string; name: string }
  _count: {
    users: number
  }
}

type MikrotikHost = {
  id: string
  name: string
}

const UserProfilesPage = () => {
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [hosts, setHosts] = useState<MikrotikHost[]>([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedHost, setSelectedHost] = useState<string>('all')

  const [formData, setFormData] = useState({
    name: '',
    hostId: '',
    sharedUsers: 1,
    rateLimit: '',
    sessionTimeout: '',
    idleTimeout: '',
    keepaliveTimeout: '',
    statusAutorefresh: '',
    transparentProxy: false
  })

  useEffect(() => {
    fetchHosts()
    fetchProfiles()
  }, [])

  useEffect(() => {
    fetchProfiles()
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

  const fetchProfiles = async () => {
    try {
      setLoading(true)
      const url =
        selectedHost && selectedHost !== 'all'
          ? `/api/mikrotik/profiles?hostId=${selectedHost}`
          : '/api/mikrotik/profiles'
      const response = await fetch(url)
      const data = await response.json()

      if (response.ok) {
        setProfiles(data.profiles || [])
      } else {
        setError(data.error || 'Failed to fetch profiles')
      }
    } catch (err) {
      setError('Failed to fetch profiles')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (profile?: Profile) => {
    if (profile) {
      setEditingProfile(profile)
      setFormData({
        name: profile.name,
        hostId: profile.host.id,
        sharedUsers: profile.sharedUsers,
        rateLimit: profile.rateLimit || '',
        sessionTimeout: profile.sessionTimeout || '',
        idleTimeout: profile.idleTimeout || '',
        keepaliveTimeout: profile.keepaliveTimeout || '',
        statusAutorefresh: profile.statusAutorefresh || '',
        transparentProxy: profile.transparentProxy
      })
    } else {
      setEditingProfile(null)
      setFormData({
        name: '',
        hostId: hosts[0]?.id || '',
        sharedUsers: 1,
        rateLimit: '',
        sessionTimeout: '',
        idleTimeout: '',
        keepaliveTimeout: '',
        statusAutorefresh: '',
        transparentProxy: false
      })
    }

    setOpenDialog(true)
    setError('')
    setSuccess('')
  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setEditingProfile(null)
    setError('')
    setSuccess('')
  }

  const handleSubmit = async () => {
    try {
      const url = editingProfile ? `/api/mikrotik/profiles?id=${editingProfile.id}` : '/api/mikrotik/profiles'
      const method = editingProfile ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(editingProfile ? 'Profile updated successfully' : 'Profile created successfully')
        handleCloseDialog()
        fetchProfiles()
      } else {
        setError(data.error || 'Failed to save profile')
      }
    } catch (err) {
      setError('Failed to save profile')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this profile?')) return

    try {
      const response = await fetch(`/api/mikrotik/profiles?id=${id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess('Profile deleted successfully')
        fetchProfiles()
      } else {
        setError(data.error || 'Failed to delete profile')
      }
    } catch (err) {
      setError('Failed to delete profile')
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
          title='User Profiles'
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
                Add Profile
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
                    <TableCell>Name</TableCell>
                    <TableCell>Host</TableCell>
                    <TableCell>Rate Limit</TableCell>
                    <TableCell>Shared Users</TableCell>
                    <TableCell>Session Timeout</TableCell>
                    <TableCell>Users</TableCell>
                    <TableCell align='right'>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {profiles.map(profile => (
                    <TableRow key={profile.id}>
                      <TableCell>
                        <Typography variant='body2' className='font-medium'>
                          {profile.name}
                        </Typography>
                      </TableCell>
                      <TableCell>{profile.host.name}</TableCell>
                      <TableCell>{profile.rateLimit || 'Unlimited'}</TableCell>
                      <TableCell>{profile.sharedUsers}</TableCell>
                      <TableCell>{profile.sessionTimeout || 'No limit'}</TableCell>
                      <TableCell>{profile._count.users}</TableCell>
                      <TableCell align='right'>
                        <IconButton size='small' color='primary' onClick={() => handleOpenDialog(profile)}>
                          <i className='tabler-edit' />
                        </IconButton>
                        <IconButton size='small' color='error' onClick={() => handleDelete(profile.id)}>
                          <i className='tabler-trash' />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {profiles.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} align='center'>
                        <Typography variant='body2' color='text.secondary'>
                          No profiles found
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
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth='md' fullWidth>
        <DialogTitle>{editingProfile ? 'Edit Profile' : 'Add New Profile'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={4} className='mt-2'>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Mikrotik Host</InputLabel>
                <Select
                  value={formData.hostId}
                  label='Mikrotik Host'
                  onChange={e => setFormData({ ...formData, hostId: e.target.value })}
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
                label='Profile Name'
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type='number'
                label='Shared Users'
                value={formData.sharedUsers}
                onChange={e => setFormData({ ...formData, sharedUsers: parseInt(e.target.value) })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label='Rate Limit'
                value={formData.rateLimit}
                onChange={e => setFormData({ ...formData, rateLimit: e.target.value })}
                placeholder='e.g., 5M/10M'
                helperText='Format: upload/download (e.g., 5M/10M)'
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label='Session Timeout'
                value={formData.sessionTimeout}
                onChange={e => setFormData({ ...formData, sessionTimeout: e.target.value })}
                placeholder='e.g., 1h, 30m'
                helperText='Format: 1h, 30m, 1d'
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label='Idle Timeout'
                value={formData.idleTimeout}
                onChange={e => setFormData({ ...formData, idleTimeout: e.target.value })}
                placeholder='e.g., 10m'
                helperText='Disconnect after inactivity'
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label='Keepalive Timeout'
                value={formData.keepaliveTimeout}
                onChange={e => setFormData({ ...formData, keepaliveTimeout: e.target.value })}
                placeholder='e.g., 1m'
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label='Status Autorefresh'
                value={formData.statusAutorefresh}
                onChange={e => setFormData({ ...formData, statusAutorefresh: e.target.value })}
                placeholder='e.g., 30s'
                helperText='How often to refresh status page'
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button variant='contained' onClick={handleSubmit}>
            {editingProfile ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default UserProfilesPage
