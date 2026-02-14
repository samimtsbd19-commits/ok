/**
 * SKYNITY - Packages Management Page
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
import Switch from '@mui/material/Switch'
import FormControlLabel from '@mui/material/FormControlLabel'

type Package = {
  id: string
  name: string
  nameEn: string | null
  price: number
  duration: number
  dataLimit: string | null
  speed: string | null
  isActive: boolean
  displayOrder: number
  host: { id: string; name: string }
  profile: { id: string; name: string } | null
  _count: {
    purchases: number
  }
}

type MikrotikHost = {
  id: string
  name: string
}

type Profile = {
  id: string
  name: string
}

const PackagesPage = () => {
  const [packages, setPackages] = useState<Package[]>([])
  const [hosts, setHosts] = useState<MikrotikHost[]>([])
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [editingPackage, setEditingPackage] = useState<Package | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedHost, setSelectedHost] = useState<string>('all')

  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    price: 0,
    duration: 1,
    dataLimit: '',
    speed: '',
    hostId: '',
    profileId: '',
    isActive: true,
    displayOrder: 0
  })

  useEffect(() => {
    fetchHosts()
    fetchPackages()
  }, [])

  useEffect(() => {
    fetchPackages()
  }, [selectedHost])

  useEffect(() => {
    if (formData.hostId) {
      fetchProfiles(formData.hostId)
    }
  }, [formData.hostId])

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

  const fetchPackages = async () => {
    try {
      setLoading(true)
      const url =
        selectedHost && selectedHost !== 'all'
          ? `/api/mikrotik/packages?hostId=${selectedHost}`
          : '/api/mikrotik/packages'
      const response = await fetch(url)
      const data = await response.json()

      if (response.ok) {
        setPackages(data.packages || [])
      } else {
        setError(data.error || 'Failed to fetch packages')
      }
    } catch (err) {
      setError('Failed to fetch packages')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (pkg?: Package) => {
    if (pkg) {
      setEditingPackage(pkg)
      setFormData({
        name: pkg.name,
        nameEn: pkg.nameEn || '',
        price: pkg.price,
        duration: pkg.duration,
        dataLimit: pkg.dataLimit || '',
        speed: pkg.speed || '',
        hostId: pkg.host.id,
        profileId: pkg.profile?.id || '',
        isActive: pkg.isActive,
        displayOrder: pkg.displayOrder
      })
      fetchProfiles(pkg.host.id)
    } else {
      setEditingPackage(null)
      setFormData({
        name: '',
        nameEn: '',
        price: 0,
        duration: 1,
        dataLimit: '',
        speed: '',
        hostId: hosts[0]?.id || '',
        profileId: '',
        isActive: true,
        displayOrder: 0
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
    setEditingPackage(null)
    setError('')
    setSuccess('')
  }

  const handleSubmit = async () => {
    try {
      const url = editingPackage ? `/api/mikrotik/packages?id=${editingPackage.id}` : '/api/mikrotik/packages'
      const method = editingPackage ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(editingPackage ? 'Package updated successfully' : 'Package created successfully')
        handleCloseDialog()
        fetchPackages()
      } else {
        setError(data.error || 'Failed to save package')
      }
    } catch (err) {
      setError('Failed to save package')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this package?')) return

    try {
      const response = await fetch(`/api/mikrotik/packages?id=${id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess('Package deleted successfully')
        fetchPackages()
      } else {
        setError(data.error || 'Failed to delete package')
      }
    } catch (err) {
      setError('Failed to delete package')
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
          title='WiFi Packages'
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
                Add Package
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
                    <TableCell>Price</TableCell>
                    <TableCell>Duration</TableCell>
                    <TableCell>Data Limit</TableCell>
                    <TableCell>Speed</TableCell>
                    <TableCell>Profile</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Sales</TableCell>
                    <TableCell align='right'>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {packages.map(pkg => (
                    <TableRow key={pkg.id}>
                      <TableCell>
                        <Typography variant='body2' className='font-medium'>
                          {pkg.name}
                        </Typography>
                        {pkg.nameEn && (
                          <Typography variant='caption' color='text.secondary'>
                            {pkg.nameEn}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>{pkg.host.name}</TableCell>
                      <TableCell>৳{pkg.price}</TableCell>
                      <TableCell>{pkg.duration}h</TableCell>
                      <TableCell>{pkg.dataLimit || 'Unlimited'}</TableCell>
                      <TableCell>{pkg.speed || 'Default'}</TableCell>
                      <TableCell>{pkg.profile?.name || 'N/A'}</TableCell>
                      <TableCell>
                        <Chip label={pkg.isActive ? 'Active' : 'Inactive'} color={pkg.isActive ? 'success' : 'default'} size='small' variant='tonal' />
                      </TableCell>
                      <TableCell>{pkg._count.purchases}</TableCell>
                      <TableCell align='right'>
                        <IconButton size='small' color='primary' onClick={() => handleOpenDialog(pkg)}>
                          <i className='tabler-edit' />
                        </IconButton>
                        <IconButton size='small' color='error' onClick={() => handleDelete(pkg.id)}>
                          <i className='tabler-trash' />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                  {packages.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={10} align='center'>
                        <Typography variant='body2' color='text.secondary'>
                          No packages found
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
        <DialogTitle>{editingPackage ? 'Edit Package' : 'Add New Package'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={4} className='mt-2'>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Mikrotik Host</InputLabel>
                <Select
                  value={formData.hostId}
                  label='Mikrotik Host'
                  onChange={e => setFormData({ ...formData, hostId: e.target.value, profileId: '' })}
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
                label='Package Name (Bengali)'
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder='৫০ টাকা - ১GB'
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label='Package Name (English)'
                value={formData.nameEn}
                onChange={e => setFormData({ ...formData, nameEn: e.target.value })}
                placeholder='50 Taka - 1GB'
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type='number'
                label='Price (৳)'
                value={formData.price}
                onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type='number'
                label='Duration (Hours)'
                value={formData.duration}
                onChange={e => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label='Data Limit'
                value={formData.dataLimit}
                onChange={e => setFormData({ ...formData, dataLimit: e.target.value })}
                placeholder='1GB, 3GB, 10GB'
                helperText='Leave blank for unlimited'
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label='Speed Limit'
                value={formData.speed}
                onChange={e => setFormData({ ...formData, speed: e.target.value })}
                placeholder='5M/10M'
                helperText='Upload/Download speed'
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
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type='number'
                label='Display Order'
                value={formData.displayOrder}
                onChange={e => setFormData({ ...formData, displayOrder: parseInt(e.target.value) })}
                helperText='Lower numbers appear first'
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isActive}
                    onChange={e => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                }
                label='Active'
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button variant='contained' onClick={handleSubmit}>
            {editingPackage ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default PackagesPage
