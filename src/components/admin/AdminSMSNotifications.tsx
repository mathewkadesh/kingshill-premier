import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import { ChatCircleDots, CheckCircle, Warning, XCircle, DeviceMobile } from '@phosphor-icons/react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useSMSNotifications } from '@/hooks/use-sms-notifications'
import { SMSNotification } from '@/lib/types'

export function AdminSMSNotifications() {
  const { notifications, getNotificationStats } = useSMSNotifications()
  const [selectedNotification, setSelectedNotification] = useState<SMSNotification | null>(null)

  const stats = getNotificationStats()

  const sortedNotifications = useMemo(() => {
    return [...notifications].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [notifications])

  const sentNotifications = useMemo(() => 
    sortedNotifications.filter(n => n.status === 'sent'),
    [sortedNotifications]
  )

  const failedNotifications = useMemo(() => 
    sortedNotifications.filter(n => n.status === 'failed'),
    [sortedNotifications]
  )

  const getEventTypeBadge = (eventType: SMSNotification['eventType']) => {
    switch (eventType) {
      case 'order_placed':
        return <Badge className="bg-blue-500 text-white">Order Placed</Badge>
      case 'order_preparing':
        return <Badge className="bg-yellow-500 text-white">Preparing</Badge>
      case 'order_ready':
        return <Badge className="bg-green-500 text-white">Ready to Collect</Badge>
      case 'order_collected':
        return <Badge className="bg-purple-500 text-white">Collected</Badge>
      case 'order_cancelled':
        return <Badge variant="destructive">Cancelled</Badge>
      default:
        return <Badge variant="secondary">{eventType}</Badge>
    }
  }

  const getStatusBadge = (status: SMSNotification['status']) => {
    switch (status) {
      case 'sent':
        return (
          <Badge className="bg-success/20 text-success border-success/30">
            <CheckCircle size={14} className="mr-1" weight="fill" />
            Sent
          </Badge>
        )
      case 'failed':
        return (
          <Badge variant="destructive">
            <XCircle size={14} className="mr-1" weight="fill" />
            Failed
          </Badge>
        )
      case 'pending':
        return (
          <Badge variant="secondary">
            <Warning size={14} className="mr-1" />
            Pending
          </Badge>
        )
    }
  }

  const NotificationDetailsView = ({ notification }: { notification: SMSNotification }) => (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>SMS Notification Details</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Order #{notification.orderNumber}
            </p>
          </div>
          {getStatusBadge(notification.status)}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium mb-1">Notification ID</p>
            <p className="text-xs text-muted-foreground font-mono">{notification.id}</p>
          </div>
          <div>
            <p className="text-sm font-medium mb-1">Event Type</p>
            {getEventTypeBadge(notification.eventType)}
          </div>
        </div>

        <Separator />

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm font-medium mb-1">Recipient</p>
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <DeviceMobile size={16} />
              {notification.phoneNumber}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium mb-1">Sent At</p>
            <p className="text-sm text-muted-foreground">
              {notification.sentAt 
                ? format(new Date(notification.sentAt), 'PPp')
                : 'Not sent yet'
              }
            </p>
          </div>
        </div>

        <Separator />

        <div>
          <p className="text-sm font-medium mb-2">Message Content</p>
          <div className="bg-muted p-4 rounded-lg">
            <pre className="text-sm whitespace-pre-wrap font-sans text-muted-foreground">
              {notification.message}
            </pre>
          </div>
        </div>

        <Button variant="outline" onClick={() => setSelectedNotification(null)} className="w-full">
          Close
        </Button>
      </CardContent>
    </Card>
  )

  const NotificationsTable = ({ 
    notificationsList, 
    emptyMessage 
  }: { 
    notificationsList: SMSNotification[]
    emptyMessage: string 
  }) => {
    if (notificationsList.length === 0) {
      return (
        <Card>
          <CardContent className="pt-6 text-center py-12">
            <p className="text-muted-foreground">{emptyMessage}</p>
          </CardContent>
        </Card>
      )
    }

    return (
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order #</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Event Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Sent At</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {notificationsList.map((notification) => (
              <TableRow key={notification.id}>
                <TableCell className="font-medium font-mono">
                  {notification.orderNumber}
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {notification.phoneNumber}
                </TableCell>
                <TableCell>
                  {getEventTypeBadge(notification.eventType)}
                </TableCell>
                <TableCell>
                  {getStatusBadge(notification.status)}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {notification.sentAt 
                    ? format(new Date(notification.sentAt), 'PP p')
                    : '-'
                  }
                </TableCell>
                <TableCell>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedNotification(notification)}
                  >
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    )
  }

  if (selectedNotification) {
    return <NotificationDetailsView notification={selectedNotification} />
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">SMS Notifications</h2>
        <p className="text-muted-foreground">
          View and manage SMS notifications sent to customers
        </p>
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Sent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <ChatCircleDots size={24} className="text-primary" />
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Successfully Sent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CheckCircle size={24} className="text-success" weight="fill" />
              <p className="text-2xl font-bold text-success">{stats.sent}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Failed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <XCircle size={24} className="text-destructive" weight="fill" />
              <p className="text-2xl font-bold text-destructive">{stats.failed}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Warning size={24} className="text-warning" />
              <p className="text-2xl font-bold text-warning">{stats.pending}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">
            All Notifications ({sortedNotifications.length})
          </TabsTrigger>
          <TabsTrigger value="sent">
            Sent ({sentNotifications.length})
          </TabsTrigger>
          <TabsTrigger value="failed">
            Failed ({failedNotifications.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <NotificationsTable
            notificationsList={sortedNotifications}
            emptyMessage="No SMS notifications yet"
          />
        </TabsContent>

        <TabsContent value="sent" className="mt-6">
          <NotificationsTable
            notificationsList={sentNotifications}
            emptyMessage="No sent notifications"
          />
        </TabsContent>

        <TabsContent value="failed" className="mt-6">
          <NotificationsTable
            notificationsList={failedNotifications}
            emptyMessage="No failed notifications"
          />
        </TabsContent>
      </Tabs>

      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <ChatCircleDots size={20} />
            SMS Notification Events
          </CardTitle>
          <CardDescription>
            Automatic SMS notifications are sent for the following events:
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-success/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle size={14} className="text-success" weight="fill" />
              </div>
              <div>
                <p className="font-medium">Order Placed</p>
                <p className="text-muted-foreground">Sent immediately when customer completes checkout</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-success/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <CheckCircle size={14} className="text-success" weight="fill" />
              </div>
              <div>
                <p className="font-medium">Order Collected</p>
                <p className="text-muted-foreground">Sent when admin marks order as collected</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-destructive/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <XCircle size={14} className="text-destructive" weight="fill" />
              </div>
              <div>
                <p className="font-medium">Order Cancelled</p>
                <p className="text-muted-foreground">Sent when admin cancels an order</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
