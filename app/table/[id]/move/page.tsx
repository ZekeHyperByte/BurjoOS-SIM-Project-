'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { ArrowRight } from 'lucide-react'

export default function MoveTablePage() {
  const params = useParams()
  const router = useRouter()
  const newTableId = params.id as string
  const supabase = createClient()

  const [orderCode, setOrderCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleMoveTable = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Find order by code
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .select('*')
        .eq('order_code', orderCode.toUpperCase())
        .single()

      if (orderError || !order) {
        setError('Order code not found. Please check and try again.')
        setLoading(false)
        return
      }

      // Check if order is still active
      if (order.status === 'completed') {
        setError('This order has already been completed.')
        setLoading(false)
        return
      }

      // Update order table_id
      const { error: updateError } = await supabase
        .from('orders')
        .update({ table_id: newTableId })
        .eq('id', order.id)

      if (updateError) {
        setError('Failed to move order. Please try again.')
        setLoading(false)
        return
      }

      // Success
      alert('Order moved successfully!')
      router.push(`/table/${newTableId}`)

    } catch (err) {
      console.error('Error moving table:', err)
      setError('An error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-orange-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-md w-full">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Move Your Order</h1>
          <p className="text-gray-600">
            Enter your 6-digit order code to move your order to this table
          </p>
        </div>

        <form onSubmit={handleMoveTable} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="orderCode" className="block text-sm font-medium text-gray-700 mb-2">
              Order Code
            </label>
            <input
              id="orderCode"
              type="text"
              value={orderCode}
              onChange={(e) => setOrderCode(e.target.value.toUpperCase())}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none text-center text-2xl font-bold tracking-wider"
              placeholder="ABC123"
              maxLength={6}
              required
            />
            <p className="text-xs text-gray-500 mt-2 text-center">
              Your order code was provided after payment confirmation
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || orderCode.length !== 6}
            className="w-full py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-semibold disabled:bg-orange-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? 'Moving Order...' : (
              <>
                Move Order
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => router.push(`/table/${newTableId}`)}
            className="w-full py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-semibold"
          >
            Cancel
          </button>
        </form>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> You can move your order to a different table multiple times before it's completed.
          </p>
        </div>
      </div>
    </div>
  )
}
