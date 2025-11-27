import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Table2, UtensilsCrossed, ShoppingCart, DollarSign } from 'lucide-react'

export default async function AdminDashboard() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Fetch statistics
  const [tablesResult, menuResult, ordersResult] = await Promise.all([
    supabase.from('tables').select('*', { count: 'exact' }),
    supabase.from('menu_items').select('*', { count: 'exact' }),
    supabase.from('orders').select('total_amount', { count: 'exact' })
      .eq('payment_status', 'completed')
  ])

  const totalTables = tablesResult.count || 0
  const totalMenu = menuResult.count || 0
  const totalOrders = ordersResult.count || 0
  const totalRevenue = ordersResult.data?.reduce((sum, order) => sum + order.total_amount, 0) || 0

  const stats = [
    { label: 'Total Tables', value: totalTables, icon: Table2, color: 'orange' },
    { label: 'Menu Items', value: totalMenu, icon: UtensilsCrossed, color: 'blue' },
    { label: 'Total Orders', value: totalOrders, icon: ShoppingCart, color: 'green' },
    { label: 'Revenue', value: `Rp ${totalRevenue.toLocaleString('id-ID')}`, icon: DollarSign, color: 'purple' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back, {user.email}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon
          const colorClasses = {
            orange: 'bg-orange-50 text-orange-600',
            blue: 'bg-blue-50 text-blue-600',
            green: 'bg-green-50 text-green-600',
            purple: 'bg-purple-50 text-purple-600',
          }

          return (
            <div key={stat.label} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${colorClasses[stat.color as keyof typeof colorClasses]}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <a
              href="/admin/tables"
              className="block p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors"
            >
              <div className="flex items-center">
                <Table2 className="w-5 h-5 text-orange-600 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">Manage Tables</p>
                  <p className="text-sm text-gray-600">Add, edit, or view QR codes</p>
                </div>
              </div>
            </a>
            <a
              href="/admin/menu"
              className="block p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              <div className="flex items-center">
                <UtensilsCrossed className="w-5 h-5 text-blue-600 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">Manage Menu</p>
                  <p className="text-sm text-gray-600">Add or update menu items</p>
                </div>
              </div>
            </a>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">System Status</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Database</span>
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                Connected
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Realtime</span>
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                Active
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Authentication</span>
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                Enabled
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
