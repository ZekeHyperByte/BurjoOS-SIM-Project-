'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { redirect } from 'next/navigation'
import { CheckCircle, Clock, DollarSign } from 'lucide-react'

type Order = {
  id: string
  order_code: string | null
  table_id: string
  customer_name: string
  status: string
  payment_status: string
  payment_method: string | null
  total_amount: number
  created_at: string
  tables: {
    table_number: string
  }
}

export default function CashierPage() {
  const supabase = createClient()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'waiting' | 'served'>('waiting')

  useEffect(() => {
    checkAuth()
    fetchOrders()

    // Real-time subscription
    const channel = supabase
      .channel('cashier-orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchOrders()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [filter])

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      redirect('/login')
    }
  }

  const fetchOrders = async () => {
    setLoading(true)

    let query = supabase
      .from('orders')
      .select('*, tables(table_number)')
      .order('created_at', { ascending: false })

    if (filter === 'waiting') {
      query = query.eq('payment_status', 'pending')
    } else {
      query = query.eq('status', 'served').eq('payment_status', 'completed')
    }

    const { data } = await query

    if (data) {
      setOrders(data as Order[])
    }
    setLoading(false)
  }

  const generateOrderCode = async (): Promise<string> => {
    const { data, error } = await supabase.rpc('generate_order_code')
    if (error || !data) {
      // Fallback if function doesn't exist
      const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
      const timestamp = Date.now().toString().slice(-3)
      let code = ''
      for (let i = 0; i < 3; i++) {
        code += letters[Math.floor(Math.random() * letters.length)]
      }
      return code + timestamp
    }
    return data
  }

  const handleConfirmPayment = async (orderId: string) => {
    const orderCode = await generateOrderCode()

    const { error } = await supabase
      .from('orders')
      .update({
        payment_status: 'completed',
        status: 'paid',
        order_code: orderCode,
        paid_at: new Date().toISOString()
      })
      .eq('id', orderId)

    if (!error) {
      alert(`Payment confirmed! Order Code: ${orderCode}\nPlease provide this code to the customer.`)
      fetchOrders()
    } else {
      alert('Failed to confirm payment')
    }
  }

  const handleCompleteOrder = async (orderId: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: 'completed' })
      .eq('id', orderId)

    // Update table status to available
    const order = orders.find(o => o.id === orderId)
    if (order) {
      await supabase
        .from('tables')
        .update({ status: 'available' })
        .eq('id', order.table_id)
    }

    if (!error) {
      alert('Order completed successfully!')
      fetchOrders()
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Cashier Dashboard</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Filter Tabs */}
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setFilter('waiting')}
            className={`px-4 py-2 rounded-lg font-medium ${
              filter === 'waiting'
                ? 'bg-orange-600 text-white'
                : 'bg-white text-gray-600'
            }`}
          >
            <Clock className="w-4 h-4 inline mr-2" />
            Waiting Payment
          </button>
          <button
            onClick={() => setFilter('served')}
            className={`px-4 py-2 rounded-lg font-medium ${
              filter === 'served'
                ? 'bg-green-600 text-white'
                : 'bg-white text-gray-600'
            }`}
          >
            <CheckCircle className="w-4 h-4 inline mr-2" />
            Ready to Checkout
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow p-4 border-l-4 border-orange-600">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-lg">Table {order.tables.table_number}</h3>
                    <p className="text-sm text-gray-600">{order.customer_name}</p>
                  </div>
                  {order.order_code && (
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-bold">
                      {order.order_code}
                    </span>
                  )}
                </div>

                <div className="mb-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Amount:</span>
                    <span className="font-bold text-orange-600">
                      Rp {order.total_amount.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Payment:</span>
                    <span className="font-medium">
                      {order.payment_method === 'cash' ? 'Cash' : 'Online'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Status:</span>
                    <span className={`font-medium ${
                      order.payment_status === 'completed' ? 'text-green-600' : 'text-orange-600'
                    }`}>
                      {order.payment_status === 'completed' ? 'Paid' : 'Waiting'}
                    </span>
                  </div>
                </div>

                {filter === 'waiting' && (
                  <button
                    onClick={() => handleConfirmPayment(order.id)}
                    className="w-full py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-medium"
                  >
                    Confirm Payment
                  </button>
                )}

                {filter === 'served' && (
                  <button
                    onClick={() => handleCompleteOrder(order.id)}
                    className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
                  >
                    Complete Order
                  </button>
                )}
              </div>
            ))}

            {orders.length === 0 && (
              <div className="col-span-full text-center py-12 bg-white rounded-lg">
                <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  {filter === 'waiting' ? 'No pending payments' : 'No orders ready for checkout'}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
