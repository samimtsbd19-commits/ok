/**
 * SKYNITY - Reports Page
 */

'use client'

import { useState, useEffect } from 'react'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import Box from '@mui/material/Box'

type MikrotikHost = {
  id: string
  name: string
}

const ReportsPage = () => {
  const [hosts, setHosts] = useState<MikrotikHost[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [salesFilters, setSalesFilters] = useState({
    hostId: 'all',
    startDate: '',
    endDate: '',
    format: 'csv'
  })

  const [usageFilters, setUsageFilters] = useState({
    hostId: 'all',
    startDate: '',
    endDate: '',
    format: 'csv'
  })

  const [userFilters, setUserFilters] = useState({
    hostId: 'all',
    status: 'all',
    format: 'csv'
  })

  useEffect(() => {
    fetchHosts()
  }, [])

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

  const generateReport = async (reportType: string, filters: any) => {
    try {
      setLoading(true)
      setError('')
      setSuccess('')

      const params = new URLSearchParams({
        type: reportType,
        format: filters.format
      })

      if (filters.hostId && filters.hostId !== 'all') params.append('hostId', filters.hostId)
      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)
      if (filters.status && filters.status !== 'all') params.append('status', filters.status)

      const response = await fetch(`/api/mikrotik/reports?${params}`)

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')

        a.href = url
        a.download = `${reportType}_${new Date().toISOString().split('T')[0]}.${filters.format}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)

        setSuccess('Report generated successfully')
      } else {
        const data = await response.json()

        setError(data.error || 'Failed to generate report')
      }
    } catch (err) {
      setError('Failed to generate report')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='flex flex-col gap-6'>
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

      {/* Sales Report */}
      <Card>
        <CardHeader
          title='Sales Report'
          subheader='Generate reports for package sales and revenue'
          avatar={<i className='tabler-shopping-cart text-3xl' />}
        />
        <Divider />
        <CardContent>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size='small'>
                <InputLabel>Host</InputLabel>
                <Select
                  value={salesFilters.hostId}
                  label='Host'
                  onChange={e => setSalesFilters({ ...salesFilters, hostId: e.target.value })}
                >
                  <MenuItem value='all'>All Hosts</MenuItem>
                  {hosts.map(host => (
                    <MenuItem key={host.id} value={host.id}>
                      {host.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size='small'
                type='date'
                label='Start Date'
                value={salesFilters.startDate}
                onChange={e => setSalesFilters({ ...salesFilters, startDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size='small'
                type='date'
                label='End Date'
                value={salesFilters.endDate}
                onChange={e => setSalesFilters({ ...salesFilters, endDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size='small'>
                <InputLabel>Format</InputLabel>
                <Select
                  value={salesFilters.format}
                  label='Format'
                  onChange={e => setSalesFilters({ ...salesFilters, format: e.target.value })}
                >
                  <MenuItem value='csv'>CSV</MenuItem>
                  <MenuItem value='xlsx'>Excel (XLSX)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Button
                variant='contained'
                color='primary'
                startIcon={loading ? <CircularProgress size={20} /> : <i className='tabler-download' />}
                onClick={() => generateReport('sales', salesFilters)}
                disabled={loading}
              >
                Generate Sales Report
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Data Usage Report */}
      <Card>
        <CardHeader
          title='Data Usage Report'
          subheader='Generate reports for data consumption by users'
          avatar={<i className='tabler-chart-bar text-3xl' />}
        />
        <Divider />
        <CardContent>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size='small'>
                <InputLabel>Host</InputLabel>
                <Select
                  value={usageFilters.hostId}
                  label='Host'
                  onChange={e => setUsageFilters({ ...usageFilters, hostId: e.target.value })}
                >
                  <MenuItem value='all'>All Hosts</MenuItem>
                  {hosts.map(host => (
                    <MenuItem key={host.id} value={host.id}>
                      {host.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size='small'
                type='date'
                label='Start Date'
                value={usageFilters.startDate}
                onChange={e => setUsageFilters({ ...usageFilters, startDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                size='small'
                type='date'
                label='End Date'
                value={usageFilters.endDate}
                onChange={e => setUsageFilters({ ...usageFilters, endDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size='small'>
                <InputLabel>Format</InputLabel>
                <Select
                  value={usageFilters.format}
                  label='Format'
                  onChange={e => setUsageFilters({ ...usageFilters, format: e.target.value })}
                >
                  <MenuItem value='csv'>CSV</MenuItem>
                  <MenuItem value='xlsx'>Excel (XLSX)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Button
                variant='contained'
                color='primary'
                startIcon={loading ? <CircularProgress size={20} /> : <i className='tabler-download' />}
                onClick={() => generateReport('usage', usageFilters)}
                disabled={loading}
              >
                Generate Usage Report
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* User Report */}
      <Card>
        <CardHeader
          title='User Report'
          subheader='Generate reports for all hotspot users'
          avatar={<i className='tabler-users text-3xl' />}
        />
        <Divider />
        <CardContent>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size='small'>
                <InputLabel>Host</InputLabel>
                <Select
                  value={userFilters.hostId}
                  label='Host'
                  onChange={e => setUserFilters({ ...userFilters, hostId: e.target.value })}
                >
                  <MenuItem value='all'>All Hosts</MenuItem>
                  {hosts.map(host => (
                    <MenuItem key={host.id} value={host.id}>
                      {host.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size='small'>
                <InputLabel>Status</InputLabel>
                <Select
                  value={userFilters.status}
                  label='Status'
                  onChange={e => setUserFilters({ ...userFilters, status: e.target.value })}
                >
                  <MenuItem value='all'>All Status</MenuItem>
                  <MenuItem value='ACTIVE'>Active</MenuItem>
                  <MenuItem value='INACTIVE'>Inactive</MenuItem>
                  <MenuItem value='EXPIRED'>Expired</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size='small'>
                <InputLabel>Format</InputLabel>
                <Select
                  value={userFilters.format}
                  label='Format'
                  onChange={e => setUserFilters({ ...userFilters, format: e.target.value })}
                >
                  <MenuItem value='csv'>CSV</MenuItem>
                  <MenuItem value='xlsx'>Excel (XLSX)</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Button
                variant='contained'
                color='primary'
                startIcon={loading ? <CircularProgress size={20} /> : <i className='tabler-download' />}
                onClick={() => generateReport('users', userFilters)}
                disabled={loading}
              >
                Generate User Report
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Report Info */}
      <Paper elevation={0} sx={{ bgcolor: 'action.hover', p: 3 }}>
        <Typography variant='h6' className='mb-2'>
          <i className='tabler-info-circle mr-2' />
          Report Information
        </Typography>
        <Typography variant='body2' color='text.secondary' className='mb-2'>
          • Reports are generated based on the filters you select above
        </Typography>
        <Typography variant='body2' color='text.secondary' className='mb-2'>
          • CSV files can be opened in Excel, Google Sheets, or any spreadsheet application
        </Typography>
        <Typography variant='body2' color='text.secondary' className='mb-2'>
          • XLSX files are native Excel format with better formatting
        </Typography>
        <Typography variant='body2' color='text.secondary'>
          • All timestamps in reports are in your local timezone
        </Typography>
      </Paper>
    </div>
  )
}

export default ReportsPage
