'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { redirect } from 'next/navigation'
import { ChefHat, Clock } from 'lucide-react'

type OrderDetail = {
  menu_item_name: string
  quantity: number
  menu_item_price: number
}

type Order = {
  id: string
  order_code: string | null
  customer_name: string
  status: string
  created_at: string
  tables: {
    table_number: string
  }
  order_details: OrderDetail[]
}

export default function KitchenPage() {
  const supabase = createClient()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuth()
    fetchOrders()

    // Real-time subscription for new orders
    const channel = supabase
      .channel('kitchen-orders')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: 'status=in.(paid,cooking)'
        },
        () => {
          fetchOrders()
        }
      )
      .subscribe()

    // Refresh every 10 seconds as backup
    const interval = setInterval(fetchOrders, 10000)

    return () => {
      supabase.removeChannel(channel)
      clearInterval(interval)
    }
  }, [])

  const checkAuth = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      redirect('/login')
    }
  }

  const fetchOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select('*, tables(table_number), order_details(*)')
      .in('status', ['paid', 'cooking'])
      .order('created_at', { ascending: true })

    if (data) {
      setOrders(data as Order[])
    }
    setLoading(false)
  }

  const handleStartCooking = async (orderId: string) => {
    await supabase
      .from('orders')
      .update({ status: 'cooking' })
      .eq('id', orderId)

    fetchOrders()
  }

  const handleFinishOrder = async (orderId: string) => {
    await supabase
      .from('orders')
      .update({ status: 'served' })
      .eq('id', orderId)

    fetchOrders()
  }

  const getTimeElapsed = (createdAt: string) => {
    const minutes = Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000)
    return minutes
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <ChefHat className="w-8 h-8 text-orange-500" />
            <h1 className="text-3xl font-bold">Kitchen Display System</h1>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {orders.map((order) => {
              const elapsed = getTimeElapsed(order.created_at)
              const isUrgent = elapsed >= 10

              return (
                <div
                  key={order.id}
                  className={`rounded-lg p-6 border-2 ${
                    order.status === 'cooking'
                      ? 'bg-blue-900 border-blue-500'
                      : isUrgent
                      ? 'bg-red-900 border-red-500 animate-pulse'
                      : 'bg-gray-800 border-orange-500'
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h2 className="text-2xl font-bold mb-1">
                        Table {order.tables.table_number}
                      </h2>
                      <p className="text-gray-300">{order.customer_name}</p>
                    </div>
                    <div className="text-right">
                      {order.order_code && (
                        <div className="px-3 py-1 bg-gray-700 rounded-lg text-sm font-bold mb-2">
                          {order.order_code}
                        </div>
                      )}
                      <div className={`flex items-center gap-1 text-sm ${isUrgent ? 'text-red-400' : 'text-gray-400'}`}>
                        <Clock className="w-4 h-4" />
                        <span>{elapsed} min ago</span>
                      </div>
                    </div>
                  </div>

                  <div className="mb-4 space-y-2">
                    {order.order_details.map((detail, idx) => (
                      <div key={idx} className="bg-gray-700 rounded p-3">
                        <div className="flex justify-between items-center">
                          <span className="font-semibold text-lg">
                            {detail.quantity}x {detail.menu_item_name}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {order.status === 'paid' && (
                    <button
                      onClick={() => handleStartCooking(order.id)}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-bold text-lg"
                    >
                      Start Cooking
                    </button>
                  )}

                  {order.status === 'cooking' && (
                    <button
                      onClick={() => handleFinishOrder(order.id)}
                      className="w-full py-3 bg-green-600 hover:bg-green-700 rounded-lg font-bold text-lg"
                    >
                      Mark as Served
                    </button>
                  )}
                </div>
              )
            })}

            {orders.length === 0 && (
              <div className="col-span-full text-center py-20 bg-gray-800 rounded-lg">
                <ChefHat className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 text-xl">No active orders</p>
                <p className="text-gray-500 mt-2">New orders will appear here automatically</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
