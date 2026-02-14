/**
 * SKYNITY - Top Users by Data Usage
 */

'use client'

import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'

const TopUsers = ({ users }: any) => {
  const formatBytes = (bytes: number) => {
    if (!bytes) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`
  }

  return (
    <Card>
      <CardHeader title='Top Users by Data' />
      <CardContent>
        <List>
          {users?.slice(0, 5).map((user: any, index: number) => (
            <ListItem key={index} divider>
              <ListItemText
                primary={user.username}
                secondary={`Downloaded: ${formatBytes(Number(user.bytesOut || 0))}`}
              />
            </ListItem>
          ))}
          {(!users || users.length === 0) && (
            <Typography variant='body2' color='text.secondary' className='text-center py-4'>
              No data available
            </Typography>
          )}
        </List>
      </CardContent>
    </Card>
  )
}

export default TopUsers
