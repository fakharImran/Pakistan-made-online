import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { orderAPI } from '../../services/api'
import { toast } from 'react-toastify'
import { FiMapPin, FiCreditCard, FiTruck, FiFileText, FiCheck, FiShield } from 'react-icons/fi'

// Placeholder images
const placeholderImages = [
  'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=100&h=100&fit=crop',
  'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=100&h=100&fit=crop',
]

const Checkout = () => {
  const navigate = useNavigate()
  const { cart, refreshCart } = useCart()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [couponCode, setCouponCode] = useState('')
  const [couponDiscount, setCouponDiscount] = useState(0)
  const [appliedCoupon, setAppliedCoupon] = useState(null)

  const [formData, setFormData] = useState({
    billing_name: user?.name || '',
    billing_email: user?.email || '',
    billing_phone: user?.phone || '',
    billing_address: user?.address || '',
    billing_city: user?.city || '',
    billing_state: user?.state || '',
    billing_zip: user?.zip || '',
    same_as_billing: true,
    shipping_name: '',
    shipping_phone: '',
    shipping_address: '',
    shipping_city: '',
    shipping_state: '',
    shipping_zip: '',
    payment_method: 'cod',
    notes: '',
  })

  const formatPrice = (price) => `Rs. ${Number(price || 0).toLocaleString()}`

  const getProductImage = (item, index) => {
    if (item.product?.primary_image) {
      return `http://localhost:8000/storage/${item.product.primary_image}`
    }
    return placeholderImages[(item.product?.id || index) % placeholderImages.length]
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return
    try {
      const response = await orderAPI.applyCoupon(couponCode, cart.subtotal)
      setCouponDiscount(response.data.discount)
      setAppliedCoupon(response.data.coupon)
      toast.success('Coupon applied!')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid coupon')
    }
  }

  const removeCoupon = () => {
    setCouponCode('')
    setCouponDiscount(0)
    setAppliedCoupon(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const orderData = {
        ...formData,
        coupon_code: appliedCoupon?.code,
      }
      const response = await orderAPI.create(orderData)
      toast.success('Order placed successfully!')
      await refreshCart()
      navigate(`/order-success/${response.data.order.order_number}`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order')
    } finally {
      setLoading(false)
    }
  }

  const total = cart.subtotal - couponDiscount

  if (cart.items.length === 0) {
    navigate('/cart')
    return null
  }

  const sectionStyle = {
    backgroundColor: 'white',
    borderRadius: '1rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    padding: '1.5rem',
    marginBottom: '1.5rem'
  }

  const sectionHeaderStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1.25rem'
  }

  const iconBoxStyle = (color) => ({
    width: '40px',
    height: '40px',
    borderRadius: '0.75rem',
    backgroundColor: color,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  })

  const labelStyle = {
    display: 'block',
    fontSize: '0.875rem',
    fontWeight: 600,
    marginBottom: '0.5rem',
    color: '#374151'
  }

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, color: '#1f2937', marginBottom: '0.5rem' }}>
          Checkout
        </h1>
        <p style={{ color: '#6b7280' }}>Complete your order</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '2rem' }}>
          {/* Left Column - Forms */}
          <div>
            {/* Billing Information */}
            <div style={sectionStyle}>
              <div style={sectionHeaderStyle}>
                <div style={iconBoxStyle('#dbeafe')}>
                  <FiMapPin size={20} style={{ color: '#2563eb' }} />
                </div>
                <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#1f2937' }}>
                  Billing Information
                </h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                <div>
                  <label style={labelStyle}>Full Name *</label>
                  <input
                    type="text"
                    name="billing_name"
                    value={formData.billing_name}
                    onChange={handleInputChange}
                    required
                    className="input-field"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label style={labelStyle}>Email *</label>
                  <input
                    type="email"
                    name="billing_email"
                    value={formData.billing_email}
                    onChange={handleInputChange}
                    required
                    className="input-field"
                    placeholder="john@example.com"
                  />
                </div>
                <div>
                  <label style={labelStyle}>Phone *</label>
                  <input
                    type="tel"
                    name="billing_phone"
                    value={formData.billing_phone}
                    onChange={handleInputChange}
                    required
                    className="input-field"
                    placeholder="0300 1234567"
                  />
                </div>
                <div>
                  <label style={labelStyle}>City *</label>
                  <input
                    type="text"
                    name="billing_city"
                    value={formData.billing_city}
                    onChange={handleInputChange}
                    required
                    className="input-field"
                    placeholder="Karachi"
                  />
                </div>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={labelStyle}>Address *</label>
                  <textarea
                    name="billing_address"
                    value={formData.billing_address}
                    onChange={handleInputChange}
                    required
                    rows="2"
                    className="input-field"
                    placeholder="Complete address..."
                  />
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div style={sectionStyle}>
              <div style={sectionHeaderStyle}>
                <div style={iconBoxStyle('#d1fae5')}>
                  <FiTruck size={20} style={{ color: '#059669' }} />
                </div>
                <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#1f2937' }}>
                  Shipping Address
                </h2>
              </div>

              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                cursor: 'pointer',
                padding: '1rem',
                backgroundColor: formData.same_as_billing ? '#f0fdfa' : '#f9fafb',
                borderRadius: '0.75rem',
                border: formData.same_as_billing ? '2px solid #038e95' : '2px solid #e5e7eb',
                marginBottom: formData.same_as_billing ? 0 : '1.25rem'
              }}>
                <input
                  type="checkbox"
                  name="same_as_billing"
                  checked={formData.same_as_billing}
                  onChange={handleInputChange}
                  style={{ width: '20px', height: '20px', accentColor: '#038e95' }}
                />
                <div>
                  <span style={{ fontWeight: 600, color: '#1f2937' }}>Same as billing address</span>
                  <p style={{ fontSize: '0.8125rem', color: '#6b7280', marginTop: '0.125rem' }}>
                    Ship to the same address entered above
                  </p>
                </div>
              </label>

              {!formData.same_as_billing && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                  <div>
                    <label style={labelStyle}>Full Name *</label>
                    <input
                      type="text"
                      name="shipping_name"
                      value={formData.shipping_name}
                      onChange={handleInputChange}
                      required={!formData.same_as_billing}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>Phone *</label>
                    <input
                      type="tel"
                      name="shipping_phone"
                      value={formData.shipping_phone}
                      onChange={handleInputChange}
                      required={!formData.same_as_billing}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label style={labelStyle}>City *</label>
                    <input
                      type="text"
                      name="shipping_city"
                      value={formData.shipping_city}
                      onChange={handleInputChange}
                      required={!formData.same_as_billing}
                      className="input-field"
                    />
                  </div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <label style={labelStyle}>Address *</label>
                    <textarea
                      name="shipping_address"
                      value={formData.shipping_address}
                      onChange={handleInputChange}
                      required={!formData.same_as_billing}
                      rows="2"
                      className="input-field"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Payment Method */}
            <div style={sectionStyle}>
              <div style={sectionHeaderStyle}>
                <div style={iconBoxStyle('#fef3c7')}>
                  <FiCreditCard size={20} style={{ color: '#d97706' }} />
                </div>
                <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#1f2937' }}>
                  Payment Method
                </h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  { value: 'cod', label: 'Cash on Delivery', desc: 'Pay when you receive your order', color: '#d1fae5', icon: '💵' },
                  { value: 'jazzcash', label: 'JazzCash', desc: 'Pay via JazzCash mobile wallet', color: '#fef3c7', icon: '📱' },
                  { value: 'easypaisa', label: 'EasyPaisa', desc: 'Pay via EasyPaisa mobile wallet', color: '#dcfce7', icon: '📲' },
                ].map((method) => (
                  <label
                    key={method.value}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '1rem 1.25rem',
                      borderRadius: '0.75rem',
                      border: formData.payment_method === method.value ? '2px solid #038e95' : '2px solid #e5e7eb',
                      backgroundColor: formData.payment_method === method.value ? '#f0fdfa' : 'white',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <input
                      type="radio"
                      name="payment_method"
                      value={method.value}
                      checked={formData.payment_method === method.value}
                      onChange={handleInputChange}
                      style={{ width: '20px', height: '20px', accentColor: '#038e95' }}
                    />
                    <span style={{ fontSize: '1.5rem' }}>{method.icon}</span>
                    <div style={{ flex: 1 }}>
                      <span style={{ fontWeight: 600, color: '#1f2937' }}>{method.label}</span>
                      <p style={{ fontSize: '0.8125rem', color: '#6b7280', marginTop: '0.125rem' }}>
                        {method.desc}
                      </p>
                    </div>
                    {formData.payment_method === method.value && (
                      <FiCheck size={20} style={{ color: '#038e95' }} />
                    )}
                  </label>
                ))}
              </div>
            </div>

            {/* Order Notes */}
            <div style={sectionStyle}>
              <div style={sectionHeaderStyle}>
                <div style={iconBoxStyle('#ede9fe')}>
                  <FiFileText size={20} style={{ color: '#7c3aed' }} />
                </div>
                <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#1f2937' }}>
                  Order Notes
                </h2>
                <span style={{ fontSize: '0.8125rem', color: '#9ca3af', marginLeft: 'auto' }}>(Optional)</span>
              </div>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows="3"
                placeholder="Any special instructions for your order..."
                className="input-field"
              />
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div>
            <div style={{
              ...sectionStyle,
              position: 'sticky',
              top: '100px',
              marginBottom: 0
            }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1f2937', marginBottom: '1.25rem' }}>
                Order Summary
              </h2>

              {/* Cart Items */}
              <div style={{
                maxHeight: '280px',
                overflowY: 'auto',
                marginBottom: '1.25rem',
                paddingRight: '0.5rem'
              }}>
                {cart.items.map((item, index) => (
                  <div key={item.id} style={{
                    display: 'flex',
                    gap: '0.75rem',
                    padding: '0.75rem 0',
                    borderBottom: '1px solid #f3f4f6'
                  }}>
                    <div style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '0.5rem',
                      overflow: 'hidden',
                      backgroundColor: '#f3f4f6',
                      flexShrink: 0
                    }}>
                      <img
                        src={getProductImage(item, index)}
                        alt=""
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{
                        fontSize: '0.875rem',
                        fontWeight: 500,
                        color: '#1f2937',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {item.product?.name}
                      </p>
                      <p style={{ fontSize: '0.8125rem', color: '#6b7280' }}>Qty: {item.quantity}</p>
                      <p style={{ fontSize: '0.875rem', fontWeight: 600, color: '#038e95' }}>
                        {formatPrice(item.subtotal)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupon */}
              <div style={{
                padding: '1rem 0',
                borderTop: '1px solid #e5e7eb',
                borderBottom: '1px solid #e5e7eb',
                marginBottom: '1rem'
              }}>
                {appliedCoupon ? (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#d1fae5',
                    padding: '0.75rem 1rem',
                    borderRadius: '0.5rem'
                  }}>
                    <span style={{ color: '#065f46', fontSize: '0.875rem', fontWeight: 500 }}>
                      "{appliedCoupon.code}" applied
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#ef4444',
                        fontSize: '0.875rem',
                        cursor: 'pointer',
                        fontWeight: 500
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Coupon code"
                      className="input-field"
                      style={{ flex: 1, fontFamily: 'monospace', textTransform: 'uppercase' }}
                    />
                    <button type="button" onClick={handleApplyCoupon} className="btn-secondary">
                      Apply
                    </button>
                  </div>
                )}
              </div>

              {/* Totals */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Subtotal</span>
                  <span style={{ fontWeight: 500 }}>{formatPrice(cart.subtotal)}</span>
                </div>
                {couponDiscount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16a34a' }}>
                    <span>Discount</span>
                    <span style={{ fontWeight: 500 }}>-{formatPrice(couponDiscount)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Shipping</span>
                  <span style={{ color: '#16a34a', fontWeight: 500 }}>Free</span>
                </div>
              </div>

              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '1rem 0',
                borderTop: '2px solid #e5e7eb',
                marginBottom: '1.5rem'
              }}>
                <span style={{ fontSize: '1.125rem', fontWeight: 700, color: '#1f2937' }}>Total</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#038e95' }}>
                  {formatPrice(total)}
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
                style={{
                  width: '100%',
                  padding: '1rem',
                  fontSize: '1rem',
                  justifyContent: 'center',
                  opacity: loading ? 0.6 : 1
                }}
              >
                {loading ? 'Placing Order...' : 'Place Order'}
              </button>

              {/* Trust Badge */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                marginTop: '1rem',
                color: '#6b7280',
                fontSize: '0.8125rem'
              }}>
                <FiShield size={16} style={{ color: '#16a34a' }} />
                <span>Secure checkout - Your data is protected</span>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 1024px) {
          form > div {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  )
}

export default Checkout
