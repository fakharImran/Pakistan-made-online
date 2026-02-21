import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { productAPI, reviewAPI, wishlistAPI } from '../../services/api'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import ProductCard from '../../components/common/ProductCard'
import { FiHeart, FiShoppingCart, FiMinus, FiPlus, FiStar, FiTruck, FiShield, FiRefreshCw, FiCheck } from 'react-icons/fi'
import { toast } from 'react-toastify'

// Placeholder images for products without images
const placeholderImages = [
  'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=600&h=600&fit=crop',
  'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=600&h=600&fit=crop',
]

const ProductDetail = () => {
  const { slug } = useParams()
  const [product, setProduct] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [reviews, setReviews] = useState({ reviews: { data: [] }, stats: {} })
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [inWishlist, setInWishlist] = useState(false)
  const [activeTab, setActiveTab] = useState('description')
  const { addToCart } = useCart()
  const { user } = useAuth()

  useEffect(() => {
    fetchProduct()
  }, [slug])

  const fetchProduct = async () => {
    setLoading(true)
    try {
      const [productRes, relatedRes, reviewsRes] = await Promise.all([
        productAPI.getBySlug(slug),
        productAPI.getRelated(slug),
        reviewAPI.getByProduct(slug),
      ])
      setProduct(productRes.data)
      setRelatedProducts(relatedRes.data)
      setReviews(reviewsRes.data)

      if (user) {
        const wishlistRes = await wishlistAPI.check(productRes.data.id)
        setInWishlist(wishlistRes.data.in_wishlist)
      }
    } catch (error) {
      console.log('Error fetching product:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = () => {
    addToCart(product.id, quantity)
  }

  const handleWishlistToggle = async () => {
    if (!user) {
      toast.info('Please login to add to wishlist')
      return
    }
    try {
      const response = await wishlistAPI.toggle(product.id)
      setInWishlist(response.data.in_wishlist)
      toast.success(response.data.message)
    } catch (error) {
      toast.error('Failed to update wishlist')
    }
  }

  const formatPrice = (price) => {
    return `Rs. ${Number(price || 0).toLocaleString()}`
  }

  const getProductImage = (imagePath, index = 0) => {
    if (imagePath) {
      return `http://localhost:8000/storage/${imagePath}`
    }
    return placeholderImages[(product?.id || index) % placeholderImages.length]
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
        <div className="loader"></div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container" style={{ paddingTop: '4rem', paddingBottom: '4rem', textAlign: 'center' }}>
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          backgroundColor: '#f3f4f6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.5rem',
          color: '#9ca3af'
        }}>
          <FiShoppingCart size={32} />
        </div>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1f2937', marginBottom: '0.75rem' }}>
          Product Not Found
        </h1>
        <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
          The product you're looking for doesn't exist or has been removed.
        </p>
        <Link to="/products" className="btn-primary">
          Browse Products
        </Link>
      </div>
    )
  }

  const images = product.images?.length > 0
    ? product.images
    : [{ image_path: null }]

  const discountPercent = product.sale_price && product.price
    ? Math.round(((product.price - product.sale_price) / product.price) * 100)
    : 0

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      {/* Breadcrumb */}
      <nav style={{ marginBottom: '1.5rem' }}>
        <ol style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.875rem',
          color: '#6b7280',
          flexWrap: 'wrap'
        }}>
          <li><Link to="/" style={{ color: '#6b7280' }}>Home</Link></li>
          <li>/</li>
          <li><Link to="/products" style={{ color: '#6b7280' }}>Products</Link></li>
          {product.category && (
            <>
              <li>/</li>
              <li>
                <Link to={`/category/${product.category.slug}`} style={{ color: '#6b7280' }}>
                  {product.category.name}
                </Link>
              </li>
            </>
          )}
          <li>/</li>
          <li style={{ color: '#038e95', fontWeight: 500 }}>{product.name}</li>
        </ol>
      </nav>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem', marginBottom: '3rem' }} className="product-detail-grid">
        {/* Images Section */}
        <div>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '1rem',
            overflow: 'hidden',
            marginBottom: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            position: 'relative'
          }}>
            <img
              src={getProductImage(images[selectedImage]?.image_path, selectedImage)}
              alt={product.name}
              style={{
                width: '100%',
                aspectRatio: '1',
                objectFit: 'cover'
              }}
            />
            {discountPercent > 0 && (
              <span style={{
                position: 'absolute',
                top: '1rem',
                left: '1rem',
                backgroundColor: '#ef4444',
                color: 'white',
                padding: '0.375rem 0.75rem',
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
                fontWeight: 600
              }}>
                -{discountPercent}% OFF
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
              {images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '0.75rem',
                    overflow: 'hidden',
                    border: selectedImage === index ? '3px solid #038e95' : '3px solid transparent',
                    flexShrink: 0,
                    cursor: 'pointer',
                    padding: 0,
                    backgroundColor: '#f3f4f6'
                  }}
                >
                  <img
                    src={getProductImage(img.image_path, index)}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info Section */}
        <div>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            padding: '2rem'
          }}>
            {/* Category */}
            {product.category && (
              <Link
                to={`/category/${product.category.slug}`}
                style={{
                  display: 'inline-block',
                  backgroundColor: '#e0f2f1',
                  color: '#038e95',
                  padding: '0.25rem 0.75rem',
                  borderRadius: '1rem',
                  fontSize: '0.8125rem',
                  fontWeight: 500,
                  marginBottom: '0.75rem'
                }}
              >
                {product.category.name}
              </Link>
            )}

            {/* Product Name */}
            <h1 style={{
              fontSize: '1.75rem',
              fontWeight: 700,
              color: '#1f2937',
              marginBottom: '1rem',
              lineHeight: 1.3
            }}>
              {product.name}
            </h1>

            {/* Rating */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '1.5rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <FiStar
                    key={star}
                    size={18}
                    style={{
                      color: star <= (reviews.stats.average_rating || 0) ? '#f59e0b' : '#e5e7eb',
                      fill: star <= (reviews.stats.average_rating || 0) ? '#f59e0b' : 'transparent'
                    }}
                  />
                ))}
              </div>
              <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                {reviews.stats.average_rating?.toFixed(1) || '0.0'} ({reviews.stats.total_reviews || 0} reviews)
              </span>
            </div>

            {/* Price */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: '1.5rem',
              flexWrap: 'wrap'
            }}>
              {product.sale_price ? (
                <>
                  <span style={{ fontSize: '2rem', fontWeight: 700, color: '#038e95' }}>
                    {formatPrice(product.sale_price)}
                  </span>
                  <span style={{
                    fontSize: '1.25rem',
                    color: '#9ca3af',
                    textDecoration: 'line-through'
                  }}>
                    {formatPrice(product.price)}
                  </span>
                  <span style={{
                    backgroundColor: '#fef2f2',
                    color: '#ef4444',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '0.375rem',
                    fontSize: '0.875rem',
                    fontWeight: 600
                  }}>
                    Save {formatPrice(product.price - product.sale_price)}
                  </span>
                </>
              ) : (
                <span style={{ fontSize: '2rem', fontWeight: 700, color: '#038e95' }}>
                  {formatPrice(product.price)}
                </span>
              )}
            </div>

            {/* Stock Status */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '1.5rem',
              padding: '0.75rem 1rem',
              borderRadius: '0.5rem',
              backgroundColor: product.stock_status === 'in_stock' ? '#f0fdf4' : '#fef2f2'
            }}>
              <FiCheck size={18} style={{
                color: product.stock_status === 'in_stock' ? '#16a34a' : '#ef4444'
              }} />
              <span style={{
                fontWeight: 500,
                color: product.stock_status === 'in_stock' ? '#16a34a' : '#ef4444'
              }}>
                {product.stock_status === 'in_stock' ? 'In Stock' : 'Out of Stock'}
              </span>
              {product.stock_quantity && product.stock_status === 'in_stock' && (
                <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
                  ({product.stock_quantity} available)
                </span>
              )}
            </div>

            {/* Short Description */}
            {product.short_description && (
              <p style={{
                color: '#4b5563',
                lineHeight: 1.7,
                marginBottom: '1.5rem'
              }}>
                {product.short_description}
              </p>
            )}

            {/* Quantity & Add to Cart */}
            {product.stock_status === 'in_stock' && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                marginBottom: '1.5rem',
                flexWrap: 'wrap'
              }}>
                {/* Quantity Selector */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  border: '2px solid #e5e7eb',
                  borderRadius: '0.5rem',
                  overflow: 'hidden'
                }}>
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    style={{
                      width: '44px',
                      height: '44px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: 'none',
                      backgroundColor: quantity <= 1 ? '#f9fafb' : 'white',
                      cursor: quantity <= 1 ? 'not-allowed' : 'pointer',
                      color: quantity <= 1 ? '#9ca3af' : '#374151'
                    }}
                    disabled={quantity <= 1}
                  >
                    <FiMinus size={18} />
                  </button>
                  <span style={{
                    width: '60px',
                    textAlign: 'center',
                    fontWeight: 600,
                    fontSize: '1rem',
                    color: '#1f2937',
                    borderLeft: '2px solid #e5e7eb',
                    borderRight: '2px solid #e5e7eb'
                  }}>
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    style={{
                      width: '44px',
                      height: '44px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: 'none',
                      backgroundColor: 'white',
                      cursor: 'pointer',
                      color: '#374151'
                    }}
                  >
                    <FiPlus size={18} />
                  </button>
                </div>

                {/* Add to Cart Button */}
                <button
                  onClick={handleAddToCart}
                  className="btn-primary"
                  style={{
                    flex: 1,
                    minWidth: '200px',
                    padding: '0.875rem 1.5rem',
                    fontSize: '1rem',
                    justifyContent: 'center'
                  }}
                >
                  <FiShoppingCart size={20} />
                  Add to Cart
                </button>

                {/* Wishlist Button */}
                <button
                  onClick={handleWishlistToggle}
                  style={{
                    width: '48px',
                    height: '48px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: inWishlist ? '2px solid #ef4444' : '2px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    backgroundColor: inWishlist ? '#fef2f2' : 'white',
                    color: inWishlist ? '#ef4444' : '#6b7280',
                    cursor: 'pointer'
                  }}
                  title={inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
                >
                  <FiHeart size={20} style={{ fill: inWishlist ? '#ef4444' : 'transparent' }} />
                </button>
              </div>
            )}

            {/* Product Meta */}
            <div style={{
              borderTop: '1px solid #e5e7eb',
              paddingTop: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
              fontSize: '0.875rem'
            }}>
              {product.sku && (
                <p>
                  <span style={{ color: '#6b7280' }}>SKU:</span>{' '}
                  <span style={{ color: '#1f2937', fontWeight: 500 }}>{product.sku}</span>
                </p>
              )}
              {product.category && (
                <p>
                  <span style={{ color: '#6b7280' }}>Category:</span>{' '}
                  <Link
                    to={`/category/${product.category.slug}`}
                    style={{ color: '#038e95', fontWeight: 500 }}
                  >
                    {product.category.name}
                  </Link>
                </p>
              )}
            </div>
          </div>

          {/* Trust Badges */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '1rem',
            marginTop: '1rem'
          }}>
            {[
              { icon: FiTruck, label: 'Free Shipping', desc: 'On orders 5,000+' },
              { icon: FiShield, label: 'Secure Payment', desc: '100% Protected' },
              { icon: FiRefreshCw, label: 'Easy Returns', desc: '7 Day Policy' }
            ].map((badge, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '0.75rem',
                  padding: '1rem',
                  textAlign: 'center',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}
              >
                <badge.icon
                  size={24}
                  style={{ color: '#038e95', margin: '0 auto 0.5rem' }}
                />
                <p style={{ fontWeight: 600, fontSize: '0.8125rem', color: '#1f2937', marginBottom: '0.125rem' }}>
                  {badge.label}
                </p>
                <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>{badge.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Description & Reviews Tabs */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '1rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        overflow: 'hidden',
        marginBottom: '3rem'
      }}>
        {/* Tab Headers */}
        <div style={{ borderBottom: '1px solid #e5e7eb' }}>
          <div style={{ display: 'flex', gap: '0' }}>
            <button
              onClick={() => setActiveTab('description')}
              style={{
                padding: '1rem 2rem',
                fontWeight: 600,
                fontSize: '0.9375rem',
                border: 'none',
                backgroundColor: 'transparent',
                cursor: 'pointer',
                borderBottom: activeTab === 'description' ? '3px solid #038e95' : '3px solid transparent',
                color: activeTab === 'description' ? '#038e95' : '#6b7280',
                marginBottom: '-1px'
              }}
            >
              Description
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              style={{
                padding: '1rem 2rem',
                fontWeight: 600,
                fontSize: '0.9375rem',
                border: 'none',
                backgroundColor: 'transparent',
                cursor: 'pointer',
                borderBottom: activeTab === 'reviews' ? '3px solid #038e95' : '3px solid transparent',
                color: activeTab === 'reviews' ? '#038e95' : '#6b7280',
                marginBottom: '-1px'
              }}
            >
              Reviews ({reviews.stats.total_reviews || 0})
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div style={{ padding: '2rem' }}>
          {activeTab === 'description' ? (
            <div
              style={{ color: '#4b5563', lineHeight: 1.8 }}
              dangerouslySetInnerHTML={{ __html: product.description || '<p>No description available for this product.</p>' }}
            />
          ) : (
            <div>
              {reviews.reviews?.data?.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {reviews.reviews.data.map((review) => (
                    <div
                      key={review.id}
                      style={{
                        padding: '1.5rem',
                        backgroundColor: '#f9fafb',
                        borderRadius: '0.75rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.75rem' }}>
                        <div style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          backgroundColor: '#038e95',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 600
                        }}>
                          {review.user?.name?.charAt(0) || 'U'}
                        </div>
                        <div style={{ flex: 1 }}>
                          <p style={{ fontWeight: 600, color: '#1f2937' }}>{review.user?.name || 'Anonymous'}</p>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <FiStar
                                key={star}
                                size={14}
                                style={{
                                  color: star <= review.rating ? '#f59e0b' : '#e5e7eb',
                                  fill: star <= review.rating ? '#f59e0b' : 'transparent'
                                }}
                              />
                            ))}
                          </div>
                        </div>
                        <span style={{ fontSize: '0.8125rem', color: '#9ca3af' }}>
                          {new Date(review.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p style={{ color: '#4b5563', lineHeight: 1.6 }}>{review.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
                  <FiStar size={48} style={{ margin: '0 auto 1rem', color: '#e5e7eb' }} />
                  <p>No reviews yet. Be the first to review this product!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.5rem'
          }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1f2937' }}>
              Related Products
            </h2>
            <Link
              to={`/category/${product.category?.slug}`}
              style={{ color: '#038e95', fontWeight: 600, fontSize: '0.9375rem' }}
            >
              View More
            </Link>
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '1.5rem'
          }}>
            {relatedProducts.slice(0, 4).map((relatedProduct, index) => (
              <ProductCard key={relatedProduct.id} product={relatedProduct} index={index} />
            ))}
          </div>
        </section>
      )}

      {/* Responsive Styles */}
      <style>{`
        @media (min-width: 1024px) {
          .product-detail-grid {
            grid-template-columns: 1fr 1fr !important;
          }
        }
      `}</style>
    </div>
  )
}

export default ProductDetail
