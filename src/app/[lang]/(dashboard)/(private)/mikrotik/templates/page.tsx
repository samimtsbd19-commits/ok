/**
 * SKYNITY - Voucher Templates Management Page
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
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Paper from '@mui/material/Paper'
import IconButton from '@mui/material/IconButton'
import Chip from '@mui/material/Chip'
import Switch from '@mui/material/Switch'
import FormControlLabel from '@mui/material/FormControlLabel'

type Template = {
  id: string
  name: string
  description: string | null
  htmlTemplate: string
  cssTemplate: string | null
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

const TemplatesPage = () => {
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [openDialog, setOpenDialog] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewHtml, setPreviewHtml] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    htmlTemplate: '',
    cssTemplate: '',
    isDefault: false
  })

  useEffect(() => {
    fetchTemplates()
  }, [])

  const fetchTemplates = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/mikrotik/templates')
      const data = await response.json()

      if (response.ok) {
        setTemplates(data.templates || [])
      } else {
        setError(data.error || 'Failed to fetch templates')
      }
    } catch (err) {
      setError('Failed to fetch templates')
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (template?: Template) => {
    if (template) {
      setEditingTemplate(template)
      setFormData({
        name: template.name,
        description: template.description || '',
        htmlTemplate: template.htmlTemplate,
        cssTemplate: template.cssTemplate || '',
        isDefault: template.isDefault
      })
    } else {
      setEditingTemplate(null)
      setFormData({
        name: '',
        description: '',
        htmlTemplate: getDefaultHtmlTemplate(),
        cssTemplate: getDefaultCssTemplate(),
        isDefault: false
      })
    }

    setOpenDialog(true)
    setError('')
    setSuccess('')
  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setEditingTemplate(null)
    setError('')
    setSuccess('')
  }

  const handleSubmit = async () => {
    try {
      const url = editingTemplate ? `/api/mikrotik/templates?id=${editingTemplate.id}` : '/api/mikrotik/templates'
      const method = editingTemplate ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(editingTemplate ? 'Template updated successfully' : 'Template created successfully')
        handleCloseDialog()
        fetchTemplates()
      } else {
        setError(data.error || 'Failed to save template')
      }
    } catch (err) {
      setError('Failed to save template')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return

    try {
      const response = await fetch(`/api/mikrotik/templates?id=${id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess('Template deleted successfully')
        fetchTemplates()
      } else {
        setError(data.error || 'Failed to delete template')
      }
    } catch (err) {
      setError('Failed to delete template')
    }
  }

  const handlePreview = (template: Template) => {
    const combinedHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <style>${template.cssTemplate || ''}</style>
        </head>
        <body>
          ${template.htmlTemplate}
        </body>
      </html>
    `

    setPreviewHtml(combinedHtml)
    setPreviewOpen(true)
  }

  const getDefaultHtmlTemplate = () => {
    return `<div class="voucher">
  <div class="header">
    <h1>WiFi Voucher</h1>
    <h2>{{packageName}}</h2>
  </div>
  <div class="details">
    <div class="row">
      <span class="label">Username:</span>
      <span class="value">{{username}}</span>
    </div>
    <div class="row">
      <span class="label">Password:</span>
      <span class="value">{{password}}</span>
    </div>
    <div class="row">
      <span class="label">Expires:</span>
      <span class="value">{{expiresAt}}</span>
    </div>
  </div>
  <div class="footer">
    <p>Visit http://{{ipAddress}} to login</p>
  </div>
</div>`
  }

  const getDefaultCssTemplate = () => {
    return `.voucher {
  width: 300px;
  padding: 20px;
  border: 2px dashed #333;
  font-family: Arial, sans-serif;
}

.header {
  text-align: center;
  margin-bottom: 20px;
}

.header h1 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.header h2 {
  margin: 5px 0;
  font-size: 18px;
  color: #666;
}

.details {
  margin: 20px 0;
}

.row {
  display: flex;
  justify-content: space-between;
  margin: 10px 0;
  padding: 8px;
  background: #f5f5f5;
}

.label {
  font-weight: bold;
}

.value {
  font-family: monospace;
}

.footer {
  text-align: center;
  margin-top: 20px;
  font-size: 12px;
  color: #666;
}`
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
          title='Voucher Templates'
          subheader='Create and manage HTML templates for printing WiFi vouchers'
          action={
            <Button variant='contained' startIcon={<i className='tabler-plus' />} onClick={() => handleOpenDialog()}>
              Add Template
            </Button>
          }
        />
        <CardContent>
          {loading ? (
            <div className='flex justify-center items-center py-8'>
              <CircularProgress />
            </div>
          ) : (
            <Grid container spacing={4}>
              {templates.map(template => (
                <Grid item xs={12} sm={6} md={4} key={template.id}>
                  <Paper elevation={2} className='p-4'>
                    <div className='flex justify-between items-start mb-2'>
                      <Typography variant='h6'>{template.name}</Typography>
                      {template.isDefault && <Chip label='Default' color='primary' size='small' />}
                    </div>
                    {template.description && (
                      <Typography variant='body2' color='text.secondary' className='mb-4'>
                        {template.description}
                      </Typography>
                    )}
                    <div className='flex gap-2 mt-4'>
                      <Button
                        size='small'
                        variant='outlined'
                        startIcon={<i className='tabler-eye' />}
                        onClick={() => handlePreview(template)}
                      >
                        Preview
                      </Button>
                      <Button
                        size='small'
                        variant='outlined'
                        color='primary'
                        startIcon={<i className='tabler-edit' />}
                        onClick={() => handleOpenDialog(template)}
                      >
                        Edit
                      </Button>
                      <IconButton size='small' color='error' onClick={() => handleDelete(template.id)}>
                        <i className='tabler-trash' />
                      </IconButton>
                    </div>
                    <Typography variant='caption' color='text.secondary' className='block mt-2'>
                      Updated: {new Date(template.updatedAt).toLocaleDateString()}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
              {templates.length === 0 && (
                <Grid item xs={12}>
                  <Typography variant='body2' color='text.secondary' className='text-center py-8'>
                    No templates found. Create your first template to get started.
                  </Typography>
                </Grid>
              )}
            </Grid>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth='lg' fullWidth>
        <DialogTitle>{editingTemplate ? 'Edit Template' : 'Add New Template'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={4} className='mt-2'>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label='Template Name'
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label='Description'
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                multiline
                rows={2}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label='HTML Template'
                value={formData.htmlTemplate}
                onChange={e => setFormData({ ...formData, htmlTemplate: e.target.value })}
                multiline
                rows={12}
                required
                helperText='Use {{username}}, {{password}}, {{packageName}}, {{expiresAt}}, {{ipAddress}} as placeholders'
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label='CSS Template'
                value={formData.cssTemplate}
                onChange={e => setFormData({ ...formData, cssTemplate: e.target.value })}
                multiline
                rows={8}
                helperText='Optional CSS styles for the voucher'
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.isDefault}
                    onChange={e => setFormData({ ...formData, isDefault: e.target.checked })}
                  />
                }
                label='Set as Default Template'
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button variant='contained' onClick={handleSubmit}>
            {editingTemplate ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth='sm' fullWidth>
        <DialogTitle>Template Preview</DialogTitle>
        <DialogContent>
          <iframe
            srcDoc={previewHtml}
            style={{ width: '100%', height: '500px', border: '1px solid #ddd', borderRadius: '4px' }}
            title='Template Preview'
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default TemplatesPage
