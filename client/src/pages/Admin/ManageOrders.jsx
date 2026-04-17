import React, { useEffect, useState } from 'react'
import { useAdminApi } from '../../actions/adminApi'

function ManageOrders() {
  const { getOrdersByStatus, changeOrderStatus } = useAdminApi()

  const [orders, setOrders] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  console.log(orders)

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await getOrdersByStatus("Confirmed");
      setOrders(data);
    } catch (err) {
      setError(err.message || "Failed to fetch orders");
      console.log(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, [])

  const handleOrdered = async (orderId) => {
    try {
      setUpdatingId(orderId);
      await changeOrderStatus(orderId, "Ordered");
      // Remove the order from the list after status change
      setOrders(prev => prev.filter(order => order.orderId !== orderId));
    } catch (err) {
      alert(err.message || "Failed to update order status");
    } finally {
      setUpdatingId(null);
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-gray-500 text-lg animate-pulse">Loading orders...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Manage Orders</h1>
          <p className="mt-1 text-gray-500">
            Confirmed orders — {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Empty State */}
        {orders.length === 0 && !error && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-400 text-lg">No confirmed orders right now.</p>
          </div>
        )}

        {/* Order List */}
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden"
            >
              {/* Order Header */}
              <div className="bg-gray-800 text-white px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-gray-300">Order</span>
                  <span className="font-bold text-[#F0C060] text-lg">
                    #{order.orderNo || '—'}
                  </span>
                </div>
                <span className="text-xs text-gray-400">
                  {formatDate(order.createdAt)}
                </span>
              </div>

              {/* Order Body */}
              <div className="p-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                  <div>
                    <span className="text-gray-400 block text-xs uppercase tracking-wide mb-0.5">Customer</span>
                    <span className="text-gray-900 font-medium">{order.name || '—'}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-xs uppercase tracking-wide mb-0.5">Phone</span>
                    <span className="text-gray-900 font-medium">{order.phone || '—'}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-xs uppercase tracking-wide mb-0.5">Quantity</span>
                    <span className="text-gray-900 font-medium">{order.quantity || '—'}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-xs uppercase tracking-wide mb-0.5">Total Amount</span>
                    <span className="text-gray-900 font-bold text-lg">₹{order.totalAmount}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-xs uppercase tracking-wide mb-0.5">Address</span>
                    <span className="text-gray-900 font-medium">{order.addressId.fullName || '—'}</span> <br />
                    <span className="text-gray-900 font-medium">{order.addressId.email || '—'}</span> <br />
                    <span className="text-gray-900 font-medium">{order.addressId.houseNo || '—'}</span> <br />
                    <span className="text-gray-900 font-medium">{order.addressId.roadName || '—'}</span> <br />
                    <span className="text-gray-900 font-medium">{order.addressId.city || '—'}</span> <br />
                    <span className="text-gray-900 font-medium">{order.addressId.state || '—'}</span> <br />
                    <span className="text-gray-900 font-medium">{order.addressId.pincode || '—'}</span> <br />
                  </div>
                </div>

                {/* Items */}
                {order.items && order.items.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-gray-100">
                    <span className="text-gray-400 text-xs uppercase tracking-wide">Items</span>
                    <ul className="mt-1 space-y-1">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="text-sm text-gray-700">
                          • {item.name || item.productName || JSON.stringify(item)}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Order Footer with Button */}
              <div className="bg-gray-50 px-5 py-3 flex items-center justify-between border-t border-gray-100">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  {order.status}
                </span>
                <button
                  onClick={() => handleOrdered(order.orderId)}
                  disabled={updatingId === order.orderId}
                  className="px-5 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 active:bg-green-800 transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {updatingId === order.orderId ? 'Updating...' : 'Ordered'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default ManageOrders