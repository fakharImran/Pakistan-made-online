import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminAPI } from '../../services/api'
import { FiShoppingBag, FiDollarSign, FiPackage, FiUsers } from 'react-icons/fi'

const Dashboard = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboard()
  }, [])

  const fetchDashboard = async () => {
    try {
      const response = await adminAPI.getDashboard()
      setData(response.data)
    } catch (error) {
      console.log('Error fetching dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price) => {
    return `Rs. ${Number(price || 0).toLocaleString()}`
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
        <div className="loader"></div>
      </div>
    )
  }

  const stats = data?.stats || {}
  const recentOrders = data?.recent_orders || []

  const statCards = [
    {
      label: 'Total Orders',
      value: stats.total_orders || 0,
      subtext: `${stats.pending_orders || 0} pending`,
      subtextColor: '#ca8a04',
      icon: FiShoppingBag,
      iconBg: '#dbeafe',
      iconColor: '#2563eb'
    },
    {
      label: 'Total Revenue',
      value: formatPrice(stats.total_revenue),
      subtext: `Today: ${formatPrice(stats.today_revenue)}`,
      subtextColor: '#16a34a',
      icon: FiDollarSign,
      iconBg: '#dcfce7',
      iconColor: '#16a34a'
    },
    {
      label: 'Products',
      value: stats.total_products || 0,
      subtext: `${stats.out_of_stock || 0} out of stock`,
      subtextColor: '#dc2626',
      icon: FiPackage,
      iconBg: '#f3e8ff',
      iconColor: '#9333ea'
    },
    {
      label: 'Customers',
      value: stats.total_customers || 0,
      subtext: '',
      subtextColor: '#6b7280',
      icon: FiUsers,
      iconBg: '#ffedd5',
      iconColor: '#ea580c'
    }
  ]

  return (
    <div>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '1.5rem', color: '#1f2937' }}>Dashboard</h1>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {statCards.map((stat, index) => (
          <div key={index} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div>
                <p style={{ color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem' }}>{stat.label}</p>
                <p style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1f2937', marginBottom: '0.25rem' }}>{stat.value}</p>
                {stat.subtext && (
                  <p style={{ fontSize: '0.8125rem', color: stat.subtextColor }}>{stat.subtext}</p>
                )}
              </div>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '1rem',
                backgroundColor: stat.iconBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: stat.iconColor
              }}>
                <stat.icon size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div style={{ backgroundColor: 'white', borderRadius: '1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontWeight: 700, fontSize: '1.125rem', color: '#1f2937' }}>Recent Orders</h2>
          <Link to="/admin/orders" style={{ color: '#038e95', fontSize: '0.875rem', fontWeight: 500 }}>
            View All →
          </Link>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f9fafb' }}>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Order</th>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Customer</th>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total</th>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '3rem 1.5rem', textAlign: 'center', color: '#9ca3af' }}>
                    No orders yet
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <Link to={`/admin/orders?id=${order.id}`} style={{ color: '#038e95', fontWeight: 500 }}>
                        {order.order_number}
                      </Link>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', color: '#374151' }}>{order.billing_name}</td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <span className={`badge ${
                        order.status === 'delivered' ? 'badge-success' :
                        order.status === 'cancelled' ? 'badge-danger' :
                        order.status === 'pending' ? 'badge-warning' : 'badge-info'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: '#1f2937' }}>{formatPrice(order.total)}</td>
                    <td style={{ padding: '1rem 1.5rem', color: '#6b7280' }}>
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
