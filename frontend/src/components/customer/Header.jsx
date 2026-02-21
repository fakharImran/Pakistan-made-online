import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FiSearch, FiShoppingCart, FiHeart, FiUser, FiMenu, FiX, FiChevronDown, FiPhone, FiMail } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { categoryAPI } from '../../services/api'

const Header = () => {
  const [categories, setCategories] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [showCategories, setShowCategories] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const { user, logout, isAdmin } = useAuth()
  const { cart } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getAll({ parent_only: true })
      setCategories(response.data || [])
    } catch (error) {
      console.log('Error fetching categories')
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`)
      setMobileMenuOpen(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 50, backgroundColor: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
      {/* Top Bar */}
      <div style={{ backgroundColor: '#038e95', color: 'white', fontSize: '0.8125rem', padding: '0.5rem 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span style={{ fontWeight: 500 }}>Free Shipping on Orders over Rs. 5,000</span>
          <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <a href="tel:+923001234567" style={{ color: 'white', display: 'flex', alignItems: 'center', gap: '0.375rem', opacity: 0.9 }}>
              <FiPhone size={14} /> +92 300 1234567
            </a>
            <a href="mailto:info@pmo.pk" style={{ color: 'white', display: 'flex', alignItems: 'center', gap: '0.375rem', opacity: 0.9 }} className="hide-mobile">
              <FiMail size={14} /> info@pmo.pk
            </a>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="container" style={{ padding: '1rem 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '2rem' }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '2rem', fontWeight: 800, color: '#038e95' }}>PMO</span>
            <span style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 500 }} className="hide-mobile">Pakistan Made Online</span>
          </Link>

          {/* Search - Desktop */}
          <form onSubmit={handleSearch} style={{ flex: 1, maxWidth: '560px' }} className="hide-mobile">
            <div style={{ display: 'flex', borderRadius: '0.5rem', overflow: 'hidden', border: '2px solid #e5e7eb' }}>
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  flex: 1,
                  padding: '0.75rem 1rem',
                  border: 'none',
                  outline: 'none',
                  fontSize: '0.9375rem'
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '0 1.25rem',
                  backgroundColor: '#038e95',
                  color: 'white',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                <FiSearch size={20} />
              </button>
            </div>
          </form>

          {/* Right Icons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            {/* User Menu */}
            {user ? (
              <div
                style={{ position: 'relative' }}
                onMouseEnter={() => setShowUserMenu(true)}
                onMouseLeave={() => setShowUserMenu(false)}
              >
                <button style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.5rem',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#374151'
                }}>
                  <div style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    backgroundColor: '#038e95',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 600,
                    fontSize: '0.875rem'
                  }}>
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span style={{ fontSize: '0.875rem', fontWeight: 500 }} className="hide-mobile">
                    {user.name?.split(' ')[0]}
                  </span>
                </button>
                {showUserMenu && (
                  <div style={{
                    position: 'absolute',
                    right: 0,
                    top: '100%',
                    marginTop: '0.5rem',
                    width: '220px',
                    backgroundColor: 'white',
                    borderRadius: '0.75rem',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                    border: '1px solid #e5e7eb',
                    overflow: 'hidden',
                    zIndex: 100
                  }}>
                    <div style={{ padding: '1rem', borderBottom: '1px solid #f3f4f6' }}>
                      <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{user.name}</p>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>{user.email}</p>
                    </div>
                    {isAdmin() && (
                      <Link to="/admin" style={{ display: 'block', padding: '0.75rem 1rem', color: '#374151', fontSize: '0.875rem' }}>
                        Admin Dashboard
                      </Link>
                    )}
                    <Link to="/account" style={{ display: 'block', padding: '0.75rem 1rem', color: '#374151', fontSize: '0.875rem' }}>
                      My Account
                    </Link>
                    <Link to="/account?tab=orders" style={{ display: 'block', padding: '0.75rem 1rem', color: '#374151', fontSize: '0.875rem' }}>
                      My Orders
                    </Link>
                    <button
                      onClick={handleLogout}
                      style={{
                        display: 'block',
                        width: '100%',
                        textAlign: 'left',
                        padding: '0.75rem 1rem',
                        color: '#ef4444',
                        background: 'none',
                        border: 'none',
                        borderTop: '1px solid #f3f4f6',
                        cursor: 'pointer',
                        fontSize: '0.875rem'
                      }}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#374151', padding: '0.5rem' }}>
                <FiUser size={22} />
                <span style={{ fontSize: '0.875rem', fontWeight: 500 }} className="hide-mobile">Login</span>
              </Link>
            )}

            {/* Wishlist */}
            {user && (
              <Link to="/wishlist" style={{ color: '#374151', padding: '0.5rem', display: 'flex' }}>
                <FiHeart size={22} />
              </Link>
            )}

            {/* Cart */}
            <Link to="/cart" style={{ position: 'relative', color: '#374151', padding: '0.5rem', display: 'flex' }}>
              <FiShoppingCart size={22} />
              {cart.item_count > 0 && (
                <span style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  backgroundColor: '#ef4444',
                  color: 'white',
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {cart.item_count}
                </span>
              )}
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{ padding: '0.5rem', background: 'none', border: 'none', cursor: 'pointer', color: '#374151' }}
              className="hide-desktop"
            >
              {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Navigation - Desktop */}
      <nav style={{ backgroundColor: '#f8fafc', borderTop: '1px solid #e5e7eb' }} className="hide-mobile">
        <div className="container">
          <ul style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0', margin: 0, listStyle: 'none' }}>
            <li>
              <Link to="/" style={{ display: 'block', padding: '0.875rem 1rem', color: '#374151', fontWeight: 500, fontSize: '0.9375rem' }}>
                Home
              </Link>
            </li>
            <li
              style={{ position: 'relative' }}
              onMouseEnter={() => setShowCategories(true)}
              onMouseLeave={() => setShowCategories(false)}
            >
              <button style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.375rem',
                padding: '0.875rem 1rem',
                color: '#374151',
                fontWeight: 500,
                fontSize: '0.9375rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer'
              }}>
                Categories <FiChevronDown size={16} />
              </button>
              {showCategories && (
                <div style={{
                  position: 'absolute',
                  left: 0,
                  top: '100%',
                  backgroundColor: 'white',
                  borderRadius: '0.75rem',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                  border: '1px solid #e5e7eb',
                  padding: '0.5rem 0',
                  minWidth: '220px',
                  zIndex: 100
                }}>
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      to={`/products?category=${category.slug}`}
                      style={{
                        display: 'block',
                        padding: '0.75rem 1.25rem',
                        color: '#374151',
                        fontSize: '0.9375rem'
                      }}
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              )}
            </li>
            <li>
              <Link to="/products" style={{ display: 'block', padding: '0.875rem 1rem', color: '#374151', fontWeight: 500, fontSize: '0.9375rem' }}>
                All Products
              </Link>
            </li>
            <li>
              <Link to="/products?on_sale=true" style={{ display: 'block', padding: '0.875rem 1rem', color: '#ef4444', fontWeight: 600, fontSize: '0.9375rem' }}>
                🔥 Sale
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div style={{ backgroundColor: 'white', borderTop: '1px solid #e5e7eb' }} className="hide-desktop">
          {/* Mobile Search */}
          <form onSubmit={handleSearch} style={{ padding: '1rem', borderBottom: '1px solid #f3f4f6' }}>
            <div style={{ display: 'flex', borderRadius: '0.5rem', overflow: 'hidden', border: '2px solid #e5e7eb' }}>
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ flex: 1, padding: '0.75rem 1rem', border: 'none', outline: 'none', fontSize: '0.9375rem' }}
              />
              <button
                type="submit"
                style={{ padding: '0 1rem', backgroundColor: '#038e95', color: 'white', border: 'none', cursor: 'pointer' }}
              >
                <FiSearch size={20} />
              </button>
            </div>
          </form>

          {/* Mobile Nav Links */}
          <nav style={{ padding: '0.5rem 0' }}>
            <Link to="/" onClick={() => setMobileMenuOpen(false)} style={{ display: 'block', padding: '0.875rem 1.25rem', color: '#374151', fontWeight: 500 }}>
              Home
            </Link>
            <Link to="/products" onClick={() => setMobileMenuOpen(false)} style={{ display: 'block', padding: '0.875rem 1.25rem', color: '#374151', fontWeight: 500 }}>
              All Products
            </Link>
            <div style={{ padding: '0.5rem 1.25rem', color: '#9ca3af', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Categories
            </div>
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                style={{ display: 'block', padding: '0.75rem 1.25rem', paddingLeft: '2rem', color: '#6b7280' }}
              >
                {category.name}
              </Link>
            ))}
            <Link
              to="/products?on_sale=true"
              onClick={() => setMobileMenuOpen(false)}
              style={{ display: 'block', padding: '0.875rem 1.25rem', color: '#ef4444', fontWeight: 600 }}
            >
              🔥 Sale
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}

export default Header
