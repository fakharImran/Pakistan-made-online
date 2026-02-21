import { Link } from 'react-router-dom'
import { FiHeart, FiShoppingCart, FiEye } from 'react-icons/fi'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import { wishlistAPI } from '../../services/api'
import { toast } from 'react-toastify'

// Placeholder images for demo
const placeholderImages = [
  'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=400&fit=crop',
]

const ProductCard = ({ product, index = 0 }) => {
  const { addToCart, loading } = useCart()
  const { user } = useAuth()

  const handleAddToCart = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addToCart(product.id)
  }

  const handleAddToWishlist = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) {
      toast.info('Please login to add to wishlist')
      return
    }
    try {
      const response = await wishlistAPI.toggle(product.id)
      toast.success(response.data.message)
    } catch (error) {
      toast.error('Failed to update wishlist')
    }
  }

  const formatPrice = (price) => {
    return `Rs. ${Number(price || 0).toLocaleString()}`
  }

  // Use product image or fallback to placeholder
  const imageUrl = product.primary_image
    ? `http://localhost:8000/storage/${product.primary_image}`
    : placeholderImages[(product.id || index) % placeholderImages.length]

  const discountPercent = product.sale_price && product.price
    ? Math.round(((product.price - product.sale_price) / product.price) * 100)
    : (product.discount_percentage || 0)

  return (
    <div className="product-card">
      <Link to={`/products/${product.slug}`}>
        {/* Image Container */}
        <div className="product-image">
          <img src={imageUrl} alt={product.name} />

          {/* Badges */}
          <div className="product-badge">
            {product.sale_price && discountPercent > 0 && (
              <span className="sale-badge">-{discountPercent}%</span>
            )}
            {product.is_featured && (
              <span className="featured-badge">Featured</span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="product-actions">
            <button onClick={handleAddToWishlist} className="action-btn" title="Add to Wishlist">
              <FiHeart size={16} />
            </button>
            <button className="action-btn" title="Quick View">
              <FiEye size={16} />
            </button>
          </div>

          {/* Out of Stock Overlay */}
          {product.stock_status === 'out_of_stock' && (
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
        </div>

        {/* Product Info */}
        <div className="product-info">
          <p className="product-category">
            {product.category?.name || 'General'}
          </p>
          <h3 className="product-name">
            {product.name}
          </h3>

          <div className="product-price">
            {product.sale_price ? (
              <>
                <span className="price-current">{formatPrice(product.sale_price)}</span>
                <span className="price-original">{formatPrice(product.price)}</span>
              </>
            ) : (
              <span className="price-current">{formatPrice(product.price)}</span>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={loading || product.stock_status === 'out_of_stock'}
            className="btn-primary"
            style={{ width: '100%' }}
          >
            <FiShoppingCart size={16} />
            Add to Cart
          </button>
        </div>
      </Link>
    </div>
  )
}

export default ProductCard
