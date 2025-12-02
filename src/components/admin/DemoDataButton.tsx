import { Button } from '@/components/ui/button'
import { useKV } from '@github/spark/hooks'
import { User, CustomerNotificationPreferences } from '@/lib/types'
import { generateDemoUsers, generateDemoPreferences } from '@/lib/demo-data-init'
import { toast } from 'sonner'
import { Users } from '@phosphor-icons/react'

export function DemoDataButton() {
  const [users, setUsers] = useKV<User[]>('users', [])
  const [, setPreferences] = useKV<Record<string, CustomerNotificationPreferences>>('customer-notification-preferences', {})

  const handleGenerateDemoData = () => {
    const existingCustomers = (users || []).filter(u => u.role === 'customer')
    
    if (existingCustomers.length >= 20) {
      toast.info('Demo data already exists')
      return
    }

    const demoUsers = generateDemoUsers(20)
    const demoPreferences = generateDemoPreferences(demoUsers)

    const admins = (users || []).filter(u => u.role === 'admin')
    setUsers([...admins, ...demoUsers])
    setPreferences(demoPreferences)

    toast.success(`Generated ${demoUsers.length} demo customers with preferences`)
  }

  return (
    <Button variant="outline" onClick={handleGenerateDemoData}>
      <Users size={18} className="mr-2" />
      Generate Demo Customers
    </Button>
  )
}
