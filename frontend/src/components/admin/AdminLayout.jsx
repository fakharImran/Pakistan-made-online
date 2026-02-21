import { useState } from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  FiHome, FiBox, FiGrid, FiShoppingBag, FiUsers, FiTag,
  FiSettings, FiMenu, FiX, FiLogOut, FiExternalLink
} from 'react-icons/fi'

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: FiHome, exact: true },
    { path: '/admin/products', label: 'Products', icon: FiBox },
    { path: '/admin/categories', label: 'Categories', icon: FiGrid },
    { path: '/admin/orders', label: 'Orders', icon: FiShoppingBag },
    { path: '/admin/customers', label: 'Customers', icon: FiUsers },
    { path: '/admin/coupons', label: 'Coupons', icon: FiTag },
    { path: '/admin/settings', label: 'Settings', icon: FiSettings },
  ]

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path
    return location.pathname.startsWith(item.path)
  }

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const navLinkStyle = (active) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.875rem 1rem',
    borderRadius: '0.5rem',
    marginBottom: '0.25rem',
    color: active ? 'white' : '#6b7280',
    backgroundColor: active ? '#038e95' : 'transparent',
    fontWeight: 500,
    fontSize: '0.9375rem',
    transition: 'all 0.2s ease',
    boxShadow: active ? '0 4px 12px rgba(3, 142, 149, 0.3)' : 'none'
  })

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* Mobile Header */}
      <header className="hide-desktop" style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '60px',
        backgroundColor: 'white',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        zIndex: 30,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 1rem'
      }}>
        <button onClick={() => setSidebarOpen(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#374151', padding: '0.5rem' }}>
          <FiMenu size={24} />
        </button>
        <span style={{ fontWeight: 700, color: '#038e95', fontSize: '1.25rem' }}>PMO Admin</span>
        <div style={{ width: '40px' }}></div>
      </header>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="hide-desktop" style={{ position: 'fixed', inset: 0, zIndex: 50 }}>
          <div
            style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={() => setSidebarOpen(false)}
          />
          <aside style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: '280px',
            backgroundColor: 'white',
            zIndex: 51,
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ padding: '1rem', borderBottom: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#038e95' }}>PMO</span>
                <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Admin</span>
              </div>
              <button onClick={() => setSidebarOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: '0.5rem' }}>
                <FiX size={24} />
              </button>
            </div>
            <nav style={{ flex: 1, padding: '1rem', overflowY: 'auto' }}>
              {menuItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  style={navLinkStyle(isActive(item))}
                >
                  <item.icon size={20} />
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hide-mobile" style={{
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        width: '260px',
        backgroundColor: 'white',
        boxShadow: '2px 0 10px rgba(0,0,0,0.05)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 40
      }}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid #f3f4f6' }}>
          <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '1.75rem', fontWeight: 800, color: '#038e95' }}>PMO</span>
            <span style={{ fontSize: '0.8125rem', color: '#6b7280', fontWeight: 500 }}>Admin</span>
          </Link>
        </div>

        <nav style={{ flex: 1, padding: '1rem', overflowY: 'auto' }}>
          {menuItems.map((item) => (
            <Link key={item.path} to={item.path} style={navLinkStyle(isActive(item))}>
              <item.icon size={20} />
              {item.label}
            </Link>
          ))}
        </nav>

        <div style={{ padding: '1rem', borderTop: '1px solid #f3f4f6' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              backgroundColor: '#038e95',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '1rem'
            }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1f2937', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', margin: 0 }}>
                {user?.name}
              </p>
              <p style={{ fontSize: '0.75rem', color: '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', margin: 0 }}>
                {user?.email}
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link
              to="/"
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.375rem',
                padding: '0.625rem',
                fontSize: '0.8125rem',
                color: '#6b7280',
                backgroundColor: '#f3f4f6',
                borderRadius: '0.375rem',
                fontWeight: 500
              }}
            >
              <FiExternalLink size={14} /> Store
            </Link>
            <button
              onClick={handleLogout}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.375rem',
                padding: '0.625rem',
                fontSize: '0.8125rem',
                color: '#ef4444',
                backgroundColor: '#fef2f2',
                borderRadius: '0.375rem',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 500
              }}
            >
              <FiLogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main" style={{ marginLeft: '260px', minHeight: '100vh', padding: '1.5rem' }}>
        <Outlet />
      </main>

      <style>{`
        @media (max-width: 1024px) {
          .admin-main { margin-left: 0 !important; padding-top: 76px !important; }
          .hide-mobile { display: none !important; }
          .hide-desktop { display: flex !important; }
        }
        @media (min-width: 1025px) {
          .hide-desktop { display: none !important; }
        }
      `}</style>
    </div>
  )
}

export default AdminLayout
