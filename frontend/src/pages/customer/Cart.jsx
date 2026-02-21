import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowLeft, FiShield, FiTruck } from 'react-icons/fi'

// Placeholder images
const placeholderImages = [
  'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=200&h=200&fit=crop',
  'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=200&h=200&fit=crop',
]

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, loading } = useCart()

  const formatPrice = (price) => {
    return `Rs. ${Number(price || 0).toLocaleString()}`
  }

  const getProductImage = (item, index) => {
    if (item.product?.primary_image) {
      return `http://localhost:8000/storage/${item.product.primary_image}`
    }
    return placeholderImages[(item.product?.id || index) % placeholderImages.length]
  }

  if (cart.items.length === 0) {
    return (
      <div className="container" style={{ paddingTop: '4rem', paddingBottom: '4rem' }}>
        <div style={{
          maxWidth: '400px',
          margin: '0 auto',
          textAlign: 'center',
          padding: '3rem 2rem'
        }}>
          <div style={{
            width: '120px',
            height: '120px',
            borderRadius: '50%',
            backgroundColor: '#f3f4f6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 2rem',
            color: '#9ca3af'
          }}>
            <FiShoppingBag size={48} />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1f2937', marginBottom: '0.75rem' }}>
            Your Cart is Empty
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '2rem', lineHeight: 1.6 }}>
            Looks like you haven't added anything to your cart yet. Explore our products and find something you'll love!
          </p>
          <Link to="/products" className="btn-primary" style={{ padding: '1rem 2rem' }}>
            <FiShoppingBag size={18} /> Start Shopping
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, color: '#1f2937', marginBottom: '0.5rem' }}>
          Shopping Cart
        </h1>
        <p style={{ color: '#6b7280' }}>
          {cart.item_count} {cart.item_count === 1 ? 'item' : 'items'} in your cart
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
        {/* Main Content */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem' }}>
          {/* Cart Items */}
          <div>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '1rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              overflow: 'hidden'
            }}>
              {/* Header */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 120px 140px 100px 50px',
                gap: '1rem',
                padding: '1rem 1.5rem',
                backgroundColor: '#f9fafb',
                borderBottom: '1px solid #e5e7eb',
                fontWeight: 600,
                fontSize: '0.8125rem',
                color: '#6b7280',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                <div>Product</div>
                <div style={{ textAlign: 'center' }}>Price</div>
                <div style={{ textAlign: 'center' }}>Quantity</div>
                <div style={{ textAlign: 'right' }}>Total</div>
                <div></div>
              </div>

              {/* Items */}
              {cart.items.map((item, index) => (
                <div key={item.id} style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 120px 140px 100px 50px',
                  gap: '1rem',
                  padding: '1.25rem 1.5rem',
                  borderBottom: '1px solid #f3f4f6',
                  alignItems: 'center'
                }}>
                  {/* Product */}
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{
                      width: '80px',
                      height: '80px',
                      borderRadius: '0.75rem',
                      overflow: 'hidden',
                      backgroundColor: '#f3f4f6',
                      flexShrink: 0,
                      border: '1px solid #e5e7eb'
                    }}>
                      <img
                        src={getProductImage(item, index)}
                        alt={item.product?.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <Link
                        to={`/products/${item.product?.slug}`}
                        style={{
                          fontWeight: 600,
                          color: '#1f2937',
                          fontSize: '0.9375rem',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          lineHeight: 1.4
                        }}
                      >
                        {item.product?.name}
                      </Link>
                      {item.product?.category?.name && (
                        <p style={{ fontSize: '0.8125rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                          {item.product.category.name}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Price */}
                  <div style={{ textAlign: 'center' }}>
                    {item.product?.sale_price ? (
                      <div>
                        <span style={{ fontWeight: 600, color: '#1f2937' }}>
                          {formatPrice(item.product.sale_price)}
                        </span>
                        <span style={{
                          display: 'block',
                          fontSize: '0.75rem',
                          color: '#9ca3af',
                          textDecoration: 'line-through'
                        }}>
                          {formatPrice(item.product.price)}
                        </span>
                      </div>
                    ) : (
                      <span style={{ fontWeight: 600, color: '#1f2937' }}>
                        {formatPrice(item.product?.current_price || item.product?.price)}
                      </span>
                    )}
                  </div>

                  {/* Quantity */}
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      border: '2px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      overflow: 'hidden',
                      backgroundColor: 'white'
                    }}>
                      <button
                        onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                        disabled={loading || item.quantity <= 1}
                        style={{
                          width: '36px',
                          height: '36px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: 'none',
                          backgroundColor: item.quantity <= 1 ? '#f9fafb' : 'white',
                          cursor: item.quantity <= 1 ? 'not-allowed' : 'pointer',
                          color: item.quantity <= 1 ? '#9ca3af' : '#374151',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <FiMinus size={14} />
                      </button>
                      <span style={{
                        width: '48px',
                        textAlign: 'center',
                        fontWeight: 600,
                        fontSize: '0.9375rem',
                        color: '#1f2937',
                        borderLeft: '2px solid #e5e7eb',
                        borderRight: '2px solid #e5e7eb',
                        padding: '0.5rem 0'
                      }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={loading}
                        style={{
                          width: '36px',
                          height: '36px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: 'none',
                          backgroundColor: 'white',
                          cursor: 'pointer',
                          color: '#374151',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <FiPlus size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Total */}
                  <div style={{ textAlign: 'right', fontWeight: 700, color: '#038e95', fontSize: '1rem' }}>
                    {formatPrice(item.subtotal)}
                  </div>

                  {/* Remove */}
                  <div style={{ textAlign: 'center' }}>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      style={{
                        width: '36px',
                        height: '36px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: 'none',
                        backgroundColor: '#fef2f2',
                        borderRadius: '0.5rem',
                        cursor: 'pointer',
                        color: '#ef4444',
                        transition: 'all 0.2s ease'
                      }}
                      title="Remove item"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Continue Shopping */}
            <Link
              to="/products"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginTop: '1.5rem',
                color: '#038e95',
                fontWeight: 600,
                fontSize: '0.9375rem'
              }}
            >
              <FiArrowLeft size={18} /> Continue Shopping
            </Link>
          </div>

          {/* Order Summary */}
          <div>
            <div style={{
              backgroundColor: 'white',
              borderRadius: '1rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              padding: '1.5rem',
              position: 'sticky',
              top: '100px'
            }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1f2937', marginBottom: '1.5rem' }}>
                Order Summary
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#6b7280' }}>Subtotal ({cart.item_count} items)</span>
                  <span style={{ fontWeight: 600, color: '#1f2937' }}>{formatPrice(cart.subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: '#6b7280' }}>Shipping</span>
                  <span style={{ color: '#16a34a', fontWeight: 500, fontSize: '0.875rem' }}>Calculated at checkout</span>
                </div>
              </div>

              <div style={{
                borderTop: '2px solid #e5e7eb',
                paddingTop: '1rem',
                marginBottom: '1.5rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.125rem', fontWeight: 700, color: '#1f2937' }}>Total</span>
                  <span style={{ fontSize: '1.5rem', fontWeight: 700, color: '#038e95' }}>{formatPrice(cart.subtotal)}</span>
                </div>
              </div>

              <Link
                to="/checkout"
                className="btn-primary"
                style={{
                  width: '100%',
                  padding: '1rem',
                  fontSize: '1rem',
                  justifyContent: 'center'
                }}
              >
                Proceed to Checkout
              </Link>

              <p style={{
                fontSize: '0.75rem',
                color: '#9ca3af',
                textAlign: 'center',
                marginTop: '1rem'
              }}>
                Taxes and shipping calculated at checkout
              </p>

              {/* Trust Badges */}
              <div style={{
                display: 'flex',
                gap: '1rem',
                marginTop: '1.5rem',
                paddingTop: '1.5rem',
                borderTop: '1px solid #e5e7eb'
              }}>
                <div style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#6b7280',
                  fontSize: '0.75rem'
                }}>
                  <FiShield size={16} style={{ color: '#16a34a' }} />
                  <span>Secure Checkout</span>
                </div>
                <div style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#6b7280',
                  fontSize: '0.75rem'
                }}>
                  <FiTruck size={16} style={{ color: '#038e95' }} />
                  <span>Fast Delivery</span>
                </div>
              </div>
            </div>

            {/* Coupon Code */}
            <div style={{
              backgroundColor: 'white',
              borderRadius: '1rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              padding: '1.5rem',
              marginTop: '1rem'
            }}>
              <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#1f2937', marginBottom: '1rem' }}>
                Have a coupon?
              </h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="Enter coupon code"
                  className="input-field"
                  style={{ flex: 1 }}
                />
                <button className="btn-secondary" style={{ flexShrink: 0 }}>
                  Apply
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Responsive Styles */}
      <style>{`
        @media (max-width: 1024px) {
          .container > div > div {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 768px) {
          .container > div > div > div:first-child > div:first-child > div:first-child {
            display: none !important;
          }
          .container > div > div > div:first-child > div:first-child > div:not(:first-child) {
            grid-template-columns: 1fr !important;
            gap: 1rem !important;
          }
        }
      `}</style>
    </div>
  )
}

export default Cart
