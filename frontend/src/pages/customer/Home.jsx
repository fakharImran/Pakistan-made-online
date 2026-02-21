import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { productAPI, categoryAPI } from '../../services/api'
import ProductCard from '../../components/common/ProductCard'
import { FiTruck, FiShield, FiHeadphones, FiCreditCard, FiArrowRight } from 'react-icons/fi'

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [latestProducts, setLatestProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [featuredRes, latestRes, categoriesRes] = await Promise.all([
        productAPI.getFeatured(),
        productAPI.getLatest(),
        categoryAPI.getAll({ parent_only: true }),
      ])
      setFeaturedProducts(featuredRes.data || [])
      setLatestProducts(latestRes.data || [])
      setCategories(categoriesRes.data || [])
    } catch (error) {
      console.log('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
        <div className="loader"></div>
      </div>
    )
  }

  const categoryIcons = ['⚡', '🏥', '💊', '🏋️', '🩺']

  return (
    <div>
      {/* Hero Banner */}
      <section className="hero-gradient" style={{ color: 'white', padding: '4rem 0' }}>
        <div className="container">
          <div style={{ maxWidth: '640px', position: 'relative', zIndex: 1 }}>
            <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 800, marginBottom: '1.25rem', lineHeight: 1.15 }}>
              Quality Physiotherapy & Healthcare Products
            </h1>
            <p style={{ fontSize: '1.125rem', marginBottom: '2rem', opacity: 0.95, lineHeight: 1.7 }}>
              Your trusted source for professional physiotherapy equipment and healthcare products in Pakistan
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/products" className="btn-white">
                Shop Now <FiArrowRight />
              </Link>
              <Link to="/products?on_sale=true" className="btn-outline">
                View Sales
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '1.5rem 0', backgroundColor: 'white', borderBottom: '1px solid #e5e7eb' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
            {[
              { icon: FiTruck, title: 'Free Shipping', desc: 'On orders over Rs. 5,000' },
              { icon: FiShield, title: 'Secure Payment', desc: '100% secure checkout' },
              { icon: FiHeadphones, title: '24/7 Support', desc: 'Dedicated support' },
              { icon: FiCreditCard, title: 'COD Available', desc: 'Pay on delivery' },
            ].map((feature, index) => (
              <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div className="feature-icon">
                  <feature.icon size={24} />
                </div>
                <div>
                  <h4 style={{ fontWeight: 600, marginBottom: '0.25rem', color: '#1f2937' }}>{feature.title}</h4>
                  <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section style={{ padding: '4rem 0' }}>
          <div className="container">
            <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '2rem', textAlign: 'center', color: '#1f2937' }}>
              Shop by Category
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.25rem' }}>
              {categories.slice(0, 5).map((category, index) => (
                <Link key={category.id} to={`/products?category=${category.slug}`} className="category-card">
                  <div className="category-icon">
                    {categoryIcons[index] || category.name.charAt(0)}
                  </div>
                  <h3 className="category-name">{category.name}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section style={{ padding: '4rem 0', backgroundColor: '#f8fafc' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1f2937' }}>Featured Products</h2>
              <Link to="/products?featured=true" style={{ color: '#038e95', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                View All <FiArrowRight size={16} />
              </Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
              {featuredProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Promo Banner */}
      <section style={{
        padding: '5rem 0',
        background: 'linear-gradient(135deg, #038e95 0%, #027178 100%)',
        color: 'white',
        textAlign: 'center'
      }}>
        <div className="container">
          <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 700, marginBottom: '1rem' }}>
            Special Discount!
          </h2>
          <p style={{ fontSize: '1.25rem', marginBottom: '2rem', opacity: 0.95 }}>
            Get up to 30% off on selected physiotherapy equipment
          </p>
          <Link to="/products?on_sale=true" className="btn-white">
            Shop Sale <FiArrowRight />
          </Link>
        </div>
      </section>

      {/* Latest Products */}
      {latestProducts.length > 0 && (
        <section style={{ padding: '4rem 0' }}>
          <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1f2937' }}>New Arrivals</h2>
              <Link to="/products" style={{ color: '#038e95', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                View All <FiArrowRight size={16} />
              </Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1.5rem' }}>
              {latestProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}

export default Home
