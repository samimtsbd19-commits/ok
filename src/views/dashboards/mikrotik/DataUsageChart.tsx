/**
 * SKYNITY - Data Usage Chart (Placeholder)
 */

'use client'

import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'

const DataUsageChart = ({ data }: any) => {
  return (
    <Card>
      <CardHeader title='Data Usage' />
      <CardContent>
        <Typography variant='body2' color='text.secondary'>
          Chart will be added here (ApexCharts/Recharts)
        </Typography>
      </CardContent>
    </Card>
  )
}

export default DataUsageChart
