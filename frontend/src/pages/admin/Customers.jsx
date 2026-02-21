import { useState, useEffect } from 'react'
import { adminAPI } from '../../services/api'
import { FiSearch, FiEye, FiToggleLeft, FiToggleRight, FiX, FiUser, FiMail, FiPhone, FiMapPin, FiShoppingBag } from 'react-icons/fi'
import { toast } from 'react-toastify'

const Customers = () => {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    fetchCustomers()
  }, [])

  const fetchCustomers = async () => {
    setLoading(true)
    try {
      const response = await adminAPI.getCustomers({ search })
      setCustomers(response.data.data || [])
    } catch (error) {
      console.log('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    fetchCustomers()
  }

  const handleViewCustomer = async (id) => {
    try {
      const response = await adminAPI.getCustomer(id)
      setSelectedCustomer(response.data)
      setShowModal(true)
    } catch (error) {
      toast.error('Failed to load customer details')
    }
  }

  const handleToggleStatus = async (id) => {
    try {
      await adminAPI.toggleCustomerStatus(id)
      toast.success('Customer status updated')
      fetchCustomers()
    } catch (error) {
      toast.error('Failed to update status')
    }
  }

  const formatPrice = (price) => `Rs. ${Number(price || 0).toLocaleString()}`

  return (
    <div>
      {/* Page Header */}
      <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1f2937', marginBottom: '1.5rem' }}>Customers</h1>

      {/* Search */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '1rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        padding: '1.25rem',
        marginBottom: '1.5rem'
      }}>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '250px', position: 'relative' }}>
            <FiSearch style={{
              position: 'absolute',
              left: '1rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#9ca3af'
            }} size={18} />
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '0.875rem 1rem 0.875rem 2.75rem',
                border: '2px solid #e5e7eb',
                borderRadius: '0.75rem',
                fontSize: '0.9375rem',
                outline: 'none',
                transition: 'all 0.2s ease'
              }}
              onFocus={(e) => e.target.style.borderColor = '#038e95'}
              onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
            />
          </div>
          <button type="submit" className="btn-primary">
            <FiSearch size={16} /> Search
          </button>
        </form>
      </div>

      {/* Customers Table */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '1rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        overflow: 'hidden'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f9fafb' }}>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Customer</th>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Contact</th>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Orders</th>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Status</th>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Joined</th>
                <th style={{ padding: '1rem 1.5rem', textAlign: 'right', fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ padding: '3rem 1.5rem', textAlign: 'center' }}>
                    <div className="loader" style={{ margin: '0 auto' }}></div>
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '3rem 1.5rem', textAlign: 'center', color: '#9ca3af' }}>
                    No customers found
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          backgroundColor: '#038e95',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'white',
                          fontWeight: 700,
                          fontSize: '1rem',
                          flexShrink: 0
                        }}>
                          {customer.name?.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 600, color: '#1f2937' }}>{customer.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <p style={{ color: '#1f2937', marginBottom: '0.125rem' }}>{customer.email}</p>
                      <p style={{ fontSize: '0.8125rem', color: '#6b7280' }}>{customer.phone || '-'}</p>
                    </td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: '28px',
                        height: '28px',
                        backgroundColor: '#dbeafe',
                        color: '#1e40af',
                        borderRadius: '0.375rem',
                        fontSize: '0.875rem',
                        fontWeight: 600
                      }}>
                        {customer.orders_count || 0}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <span className={`badge ${customer.is_active ? 'badge-success' : 'badge-danger'}`}>
                        {customer.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', color: '#6b7280', fontSize: '0.875rem' }}>
                      {new Date(customer.created_at).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', textAlign: 'right' }}>
                      <button
                        onClick={() => handleViewCustomer(customer.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: '0.5rem',
                          cursor: 'pointer',
                          color: '#038e95',
                          borderRadius: '0.375rem'
                        }}
                        title="View Details"
                      >
                        <FiEye size={18} />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(customer.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: '0.5rem',
                          cursor: 'pointer',
                          color: customer.is_active ? '#16a34a' : '#ef4444',
                          borderRadius: '0.375rem',
                          marginLeft: '0.25rem'
                        }}
                        title={customer.is_active ? 'Deactivate' : 'Activate'}
                      >
                        {customer.is_active ? <FiToggleRight size={18} /> : <FiToggleLeft size={18} />}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail Modal */}
      {showModal && selectedCustomer && (
        <div style={{
          position: 'fixed',
          inset: 0,
          zIndex: 50,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem'
        }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              backdropFilter: 'blur(4px)'
            }}
            onClick={() => setShowModal(false)}
          />
          <div style={{
            position: 'relative',
            backgroundColor: 'white',
            borderRadius: '1rem',
            boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
            width: '100%',
            maxWidth: '500px',
            maxHeight: '90vh',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '1.5rem',
              borderBottom: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: '#038e95',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 700,
                  fontSize: '1.5rem'
                }}>
                  {selectedCustomer.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1f2937', marginBottom: '0.25rem' }}>
                    {selectedCustomer.name}
                  </h2>
                  <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>{selectedCustomer.email}</p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '0.5rem',
                  cursor: 'pointer',
                  color: '#6b7280',
                  borderRadius: '0.375rem'
                }}
              >
                <FiX size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '1.5rem', overflowY: 'auto', maxHeight: 'calc(90vh - 160px)' }}>
              {/* Customer Info */}
              <div style={{
                backgroundColor: '#f9fafb',
                borderRadius: '0.75rem',
                padding: '1rem',
                marginBottom: '1.5rem'
              }}>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#6b7280', fontSize: '0.875rem' }}>
                      <FiPhone size={14} /> Phone
                    </span>
                    <span style={{ color: '#1f2937', fontWeight: 500 }}>{selectedCustomer.phone || '-'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#6b7280', fontSize: '0.875rem' }}>
                      <FiMapPin size={14} /> City
                    </span>
                    <span style={{ color: '#1f2937', fontWeight: 500 }}>{selectedCustomer.city || '-'}</span>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                <div style={{
                  backgroundColor: '#dbeafe',
                  borderRadius: '0.75rem',
                  padding: '1rem',
                  textAlign: 'center'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.375rem', color: '#1e40af', marginBottom: '0.5rem' }}>
                    <FiShoppingBag size={18} />
                  </div>
                  <p style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e40af' }}>{selectedCustomer.orders_count || 0}</p>
                  <p style={{ fontSize: '0.75rem', color: '#3b82f6' }}>Total Orders</p>
                </div>
                <div style={{
                  backgroundColor: '#d1fae5',
                  borderRadius: '0.75rem',
                  padding: '1rem',
                  textAlign: 'center'
                }}>
                  <p style={{ fontSize: '1.25rem', fontWeight: 700, color: '#065f46' }}>
                    {formatPrice(selectedCustomer.orders_sum_total)}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: '#059669', marginTop: '0.25rem' }}>Total Spent</p>
                </div>
              </div>

              {/* Recent Orders */}
              {selectedCustomer.orders?.length > 0 && (
                <div>
                  <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#374151', marginBottom: '0.75rem' }}>Recent Orders</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '160px', overflowY: 'auto' }}>
                    {selectedCustomer.orders.map((order) => (
                      <div key={order.id} style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.75rem',
                        backgroundColor: '#f9fafb',
                        borderRadius: '0.5rem',
                        fontSize: '0.875rem'
                      }}>
                        <span style={{ fontWeight: 500, color: '#038e95' }}>{order.order_number}</span>
                        <span style={{ color: '#6b7280' }}>{new Date(order.created_at).toLocaleDateString()}</span>
                        <span style={{ fontWeight: 600, color: '#1f2937' }}>{formatPrice(order.total)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Member Since */}
              <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                <p style={{ fontSize: '0.8125rem', color: '#6b7280', textAlign: 'center' }}>
                  Member since {new Date(selectedCustomer.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: '1.25rem 1.5rem',
              borderTop: '1px solid #e5e7eb',
              display: 'flex',
              justifyContent: 'flex-end',
              backgroundColor: '#f9fafb'
            }}>
              <button onClick={() => setShowModal(false)} className="btn-secondary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Customers
