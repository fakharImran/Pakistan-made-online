import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { wishlistAPI } from '../../services/api'
import { useCart } from '../../context/CartContext'
import { FiHeart, FiTrash2, FiShoppingCart, FiArrowRight } from 'react-icons/fi'
import { toast } from 'react-toastify'

// Placeholder images for products without images
const placeholderImages = [
  'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400&h=400&fit=crop',
]

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([])
  const [loading, setLoading] = useState(true)
  const { addToCart } = useCart()

  useEffect(() => {
    fetchWishlist()
  }, [])

  const fetchWishlist = async () => {
    try {
      const response = await wishlistAPI.get()
      setWishlist(response.data)
    } catch (error) {
      console.log('Error fetching wishlist:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRemove = async (productId) => {
    try {
      await wishlistAPI.remove(productId)
      setWishlist(wishlist.filter(item => item.product_id !== productId))
      toast.success('Removed from wishlist')
    } catch (error) {
      toast.error('Failed to remove from wishlist')
    }
  }

  const handleAddToCart = (productId) => {
    addToCart(productId)
  }

  const formatPrice = (price) => {
    return `Rs. ${Number(price || 0).toLocaleString()}`
  }

  const getProductImage = (item, index) => {
    if (item.product?.primary_image) {
      return `http://localhost:8000/storage/${item.product.primary_image}`
    }
    return placeholderImages[(item.product?.id || index) % placeholderImages.length]
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
        <div className="loader"></div>
      </div>
    )
  }

  if (wishlist.length === 0) {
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
            backgroundColor: '#fef2f2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 2rem',
            color: '#f87171'
          }}>
            <FiHeart size={48} />
          </div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1f2937', marginBottom: '0.75rem' }}>
            Your Wishlist is Empty
          </h1>
          <p style={{ color: '#6b7280', marginBottom: '2rem', lineHeight: 1.6 }}>
            Save items you love to your wishlist and they'll appear here for easy access.
          </p>
          <Link to="/products" className="btn-primary" style={{ padding: '1rem 2rem' }}>
            <FiShoppingCart size={18} /> Explore Products
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.875rem',
          color: '#6b7280',
          marginBottom: '1rem'
        }}>
          <Link to="/" style={{ color: '#6b7280' }}>Home</Link>
          <span>/</span>
          <span style={{ color: '#038e95' }}>Wishlist</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: '#1f2937', marginBottom: '0.25rem' }}>
              My Wishlist
            </h1>
            <p style={{ color: '#6b7280' }}>
              {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'} saved
            </p>
          </div>
          <Link
            to="/products"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              color: '#038e95',
              fontWeight: 600,
              fontSize: '0.9375rem'
            }}
          >
            Continue Shopping <FiArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* Wishlist Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
        gap: '1.5rem'
      }}>
        {wishlist.map((item, index) => (
          <div
            key={item.id}
            style={{
              backgroundColor: 'white',
              borderRadius: '1rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              overflow: 'hidden',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease'
            }}
          >
            {/* Product Image */}
            <Link to={`/products/${item.product?.slug}`} style={{ display: 'block', position: 'relative' }}>
              <div style={{
                aspectRatio: '1',
                backgroundColor: '#f3f4f6',
                overflow: 'hidden'
              }}>
                <img
                  src={getProductImage(item, index)}
                  alt={item.product?.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: 'transform 0.3s ease'
                  }}
                />
              </div>
              {/* Discount Badge */}
              {item.product?.sale_price && item.product?.discount_percentage > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '0.75rem',
                  left: '0.75rem',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  padding: '0.25rem 0.625rem',
                  borderRadius: '0.375rem',
                  fontSize: '0.75rem',
                  fontWeight: 600
                }}>
                  -{item.product.discount_percentage}%
                </span>
              )}
              {/* Out of Stock Badge */}
              {item.product?.stock_status !== 'in_stock' && (
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: 'rgba(0,0,0,0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{
                    backgroundColor: '#ef4444',
                    color: 'white',
                    padding: '0.5rem 1rem',
                    borderRadius: '0.375rem',
                    fontWeight: 600
                  }}>
                    Out of Stock
                  </span>
                </div>
              )}
            </Link>

            {/* Product Info */}
            <div style={{ padding: '1.25rem' }}>
              {/* Category */}
              {item.product?.category?.name && (
                <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.375rem' }}>
                  {item.product.category.name}
                </p>
              )}

              {/* Product Name */}
              <Link to={`/products/${item.product?.slug}`}>
                <h3 style={{
                  fontWeight: 600,
                  color: '#1f2937',
                  fontSize: '0.9375rem',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  minHeight: '2.8rem',
                  lineHeight: 1.4,
                  marginBottom: '0.75rem'
                }}>
                  {item.product?.name}
                </h3>
              </Link>

              {/* Price */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '1rem'
              }}>
                {item.product?.sale_price ? (
                  <>
                    <span style={{ fontSize: '1.125rem', fontWeight: 700, color: '#038e95' }}>
                      {formatPrice(item.product.sale_price)}
                    </span>
                    <span style={{
                      fontSize: '0.875rem',
                      color: '#9ca3af',
                      textDecoration: 'line-through'
                    }}>
                      {formatPrice(item.product.price)}
                    </span>
                  </>
                ) : (
                  <span style={{ fontSize: '1.125rem', fontWeight: 700, color: '#038e95' }}>
                    {formatPrice(item.product?.price)}
                  </span>
                )}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={() => handleAddToCart(item.product_id)}
                  disabled={item.product?.stock_status !== 'in_stock'}
                  className="btn-primary"
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    fontSize: '0.875rem',
                    opacity: item.product?.stock_status !== 'in_stock' ? 0.5 : 1,
                    cursor: item.product?.stock_status !== 'in_stock' ? 'not-allowed' : 'pointer'
                  }}
                >
                  <FiShoppingCart size={16} />
                  {item.product?.stock_status === 'in_stock' ? 'Add to Cart' : 'Out of Stock'}
                </button>
                <button
                  onClick={() => handleRemove(item.product_id)}
                  style={{
                    width: '44px',
                    height: '44px',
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
                  title="Remove from wishlist"
                >
                  <FiTrash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Wishlist
