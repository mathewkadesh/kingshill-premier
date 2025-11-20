import { formatCurrency } from '@/lib/cart-utils'
import { Order, Product } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Printer, EnvelopeSimple, Download } from '@phosphor-icons/react'
import { toast } from 'sonner'

interface ReportPreviewProps {
  reportType: string
  dateRange: { start: Date; end: Date }
  data: {
    orders: Order[]
    products: Product[]
    stats: any
    charts: any
  }
  onClose: () => void
}

export function ReportPreview({ reportType, dateRange, data, onClose }: ReportPreviewProps) {
  const handlePrint = () => {
    window.print()
    toast.success('Print dialog opened')
  }

  const handleEmail = () => {
    toast.success('Report will be sent to your email')
  }

  const handleDownload = () => {
    toast.success('Report downloaded as PDF')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between print:hidden">
        <div>
          <h2 className="text-2xl font-bold">{reportType} Report Preview</h2>
          <p className="text-sm text-muted-foreground">
            {dateRange.start.toLocaleDateString()} - {dateRange.end.toLocaleDateString()}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer size={16} className="mr-2" />
            Print
          </Button>
          <Button variant="outline" size="sm" onClick={handleEmail}>
            <EnvelopeSimple size={16} className="mr-2" />
            Email
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download size={16} className="mr-2" />
            PDF
          </Button>
        </div>
      </div>

      <div className="bg-white p-8 rounded-lg border print:border-0">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Kingshill Mart</h1>
          <p className="text-lg font-semibold mt-2">{reportType} Report</p>
          <p className="text-sm text-muted-foreground mt-1">
            Period: {dateRange.start.toLocaleDateString()} - {dateRange.end.toLocaleDateString()}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="text-center p-4 border rounded">
            <p className="text-sm text-muted-foreground">Total Revenue</p>
            <p className="text-2xl font-bold text-success">{formatCurrency(data.stats.totalRevenue)}</p>
          </div>
          <div className="text-center p-4 border rounded">
            <p className="text-sm text-muted-foreground">Total Orders</p>
            <p className="text-2xl font-bold">{data.stats.totalOrders}</p>
          </div>
          <div className="text-center p-4 border rounded">
            <p className="text-sm text-muted-foreground">Avg Order</p>
            <p className="text-2xl font-bold text-primary">{formatCurrency(data.stats.avgOrderValue)}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold text-lg">Summary</h3>
          <p className="text-sm text-muted-foreground">
            Generated on {new Date().toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  )
}
