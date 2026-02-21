import { useState, useEffect } from 'react'
import { useSearchParams, useParams, Link } from 'react-router-dom'
import { productAPI, categoryAPI } from '../../services/api'
import ProductCard from '../../components/common/ProductCard'
import { FiFilter, FiX, FiGrid, FiList, FiChevronLeft, FiChevronRight, FiSearch, FiTag } from 'react-icons/fi'

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const { slug } = useParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentCategory, setCurrentCategory] = useState(null)
  const [pagination, setPagination] = useState({})
  const [showFilters, setShowFilters] = useState(false)
  const [viewMode, setViewMode] = useState('grid')

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    sort: searchParams.get('sort') || 'latest',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    in_stock: searchParams.get('in_stock') === 'true',
    featured: searchParams.get('featured') === 'true',
    on_sale: searchParams.get('on_sale') === 'true',
  })

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [slug, searchParams])

  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getAll()
      setCategories(response.data)
    } catch (error) {
      console.log('Error fetching categories:', error)
    }
  }

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const params = {
        search: searchParams.get('search'),
        sort: searchParams.get('sort') || 'latest',
        min_price: searchParams.get('min_price'),
        max_price: searchParams.get('max_price'),
        in_stock: searchParams.get('in_stock'),
        featured: searchParams.get('featured'),
        on_sale: searchParams.get('on_sale'),
        page: searchParams.get('page') || 1,
      }

      let response
      if (slug) {
        response = await categoryAPI.getProducts(slug, params)
        const catResponse = await categoryAPI.getBySlug(slug)
        setCurrentCategory(catResponse.data)
      } else {
        response = await productAPI.getAll(params)
        setCurrentCategory(null)
      }

      setProducts(response.data.data || response.data)
      setPagination({
        current_page: response.data.current_page,
        last_page: response.data.last_page,
        total: response.data.total,
      })
    } catch (error) {
      console.log('Error fetching products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
  }

  const applyFilters = () => {
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== '') {
        params.set(key, value)
      }
    })
    setSearchParams(params)
    setShowFilters(false)
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      sort: 'latest',
      min_price: '',
      max_price: '',
      in_stock: false,
      featured: false,
      on_sale: false,
    })
    setSearchParams({})
  }

  const handlePageChange = (page) => {
    const params = new URLSearchParams(searchParams)
    params.set('page', page)
    setSearchParams(params)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const activeFiltersCount = [
    filters.min_price,
    filters.max_price,
    filters.in_stock,
    filters.on_sale,
    filters.featured
  ].filter(Boolean).length

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
      {/* Page Header */}
      <div style={{ marginBottom: '2rem' }}>
        {/* Breadcrumb */}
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
          <Link to="/products" style={{ color: currentCategory ? '#6b7280' : '#038e95' }}>Products</Link>
          {currentCategory && (
            <>
              <span>/</span>
              <span style={{ color: '#038e95' }}>{currentCategory.name}</span>
            </>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, color: '#1f2937', marginBottom: '0.5rem' }}>
              {currentCategory ? currentCategory.name : 'All Products'}
            </h1>
            {currentCategory?.description && (
              <p style={{ color: '#6b7280', maxWidth: '600px', lineHeight: 1.6 }}>{currentCategory.description}</p>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '2rem' }}>
        {/* Sidebar Filters - Desktop */}
        <aside style={{
          width: '280px',
          flexShrink: 0,
          display: 'none'
        }} className="filters-sidebar">
          <div style={{
            backgroundColor: 'white',
            borderRadius: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            padding: '1.5rem',
            position: 'sticky',
            top: '100px'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              marginBottom: '1.5rem',
              paddingBottom: '1rem',
              borderBottom: '1px solid #e5e7eb'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '0.75rem',
                backgroundColor: '#e0f2f1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#038e95'
              }}>
                <FiFilter size={20} />
              </div>
              <div>
                <h3 style={{ fontWeight: 700, fontSize: '1.125rem', color: '#1f2937' }}>Filters</h3>
                {activeFiltersCount > 0 && (
                  <span style={{ fontSize: '0.75rem', color: '#038e95' }}>{activeFiltersCount} active</span>
                )}
              </div>
            </div>

            {/* Search */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#374151', marginBottom: '0.5rem' }}>
                Search
              </label>
              <div style={{ position: 'relative' }}>
                <FiSearch style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="input-field"
                  style={{ paddingLeft: '2.5rem' }}
                />
              </div>
            </div>

            {/* Categories */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#374151', marginBottom: '0.75rem' }}>
                Categories
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <Link
                  to="/products"
                  style={{
                    padding: '0.625rem 0.875rem',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    color: !currentCategory ? '#038e95' : '#374151',
                    backgroundColor: !currentCategory ? '#e0f2f1' : 'transparent',
                    fontWeight: !currentCategory ? 600 : 400,
                    transition: 'all 0.2s ease'
                  }}
                >
                  All Products
                </Link>
                {categories.filter(c => !c.parent_id).map((category) => (
                  <Link
                    key={category.id}
                    to={`/category/${category.slug}`}
                    style={{
                      padding: '0.625rem 0.875rem',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      color: currentCategory?.id === category.id ? '#038e95' : '#374151',
                      backgroundColor: currentCategory?.id === category.id ? '#e0f2f1' : 'transparent',
                      fontWeight: currentCategory?.id === category.id ? 600 : 400,
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#374151', marginBottom: '0.5rem' }}>
                Price Range (Rs.)
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.min_price}
                  onChange={(e) => handleFilterChange('min_price', e.target.value)}
                  className="input-field"
                  style={{ flex: 1 }}
                />
                <span style={{ color: '#9ca3af' }}>-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.max_price}
                  onChange={(e) => handleFilterChange('max_price', e.target.value)}
                  className="input-field"
                  style={{ flex: 1 }}
                />
              </div>
            </div>

            {/* Checkboxes */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#374151', marginBottom: '0.75rem' }}>
                Availability
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  cursor: 'pointer',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '0.5rem',
                  backgroundColor: filters.in_stock ? '#e0f2f1' : 'transparent',
                  transition: 'all 0.2s ease'
                }}>
                  <input
                    type="checkbox"
                    checked={filters.in_stock}
                    onChange={(e) => handleFilterChange('in_stock', e.target.checked)}
                    style={{ width: '18px', height: '18px', accentColor: '#038e95' }}
                  />
                  <span style={{ fontSize: '0.875rem', color: '#374151' }}>In Stock Only</span>
                </label>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  cursor: 'pointer',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '0.5rem',
                  backgroundColor: filters.on_sale ? '#fef3c7' : 'transparent',
                  transition: 'all 0.2s ease'
                }}>
                  <input
                    type="checkbox"
                    checked={filters.on_sale}
                    onChange={(e) => handleFilterChange('on_sale', e.target.checked)}
                    style={{ width: '18px', height: '18px', accentColor: '#038e95' }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FiTag size={14} style={{ color: '#f59e0b' }} />
                    <span style={{ fontSize: '0.875rem', color: '#374151' }}>On Sale</span>
                  </div>
                </label>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  cursor: 'pointer',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '0.5rem',
                  backgroundColor: filters.featured ? '#fce7f3' : 'transparent',
                  transition: 'all 0.2s ease'
                }}>
                  <input
                    type="checkbox"
                    checked={filters.featured}
                    onChange={(e) => handleFilterChange('featured', e.target.checked)}
                    style={{ width: '18px', height: '18px', accentColor: '#038e95' }}
                  />
                  <span style={{ fontSize: '0.875rem', color: '#374151' }}>Featured Only</span>
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
              <button onClick={applyFilters} className="btn-primary" style={{ flex: 1 }}>
                Apply Filters
              </button>
              <button onClick={clearFilters} className="btn-secondary" style={{ flex: 1 }}>
                Clear
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Toolbar */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '1.5rem',
            backgroundColor: 'white',
            borderRadius: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            padding: '1rem 1.5rem',
            flexWrap: 'wrap'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {/* Mobile Filter Button */}
              <button
                onClick={() => setShowFilters(true)}
                className="mobile-filter-btn"
                style={{
                  display: 'none',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.625rem 1rem',
                  backgroundColor: '#f3f4f6',
                  border: 'none',
                  borderRadius: '0.5rem',
                  fontWeight: 500,
                  color: '#374151',
                  cursor: 'pointer',
                  position: 'relative'
                }}
              >
                <FiFilter size={18} />
                <span>Filters</span>
                {activeFiltersCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '-4px',
                    right: '-4px',
                    width: '20px',
                    height: '20px',
                    backgroundColor: '#038e95',
                    color: 'white',
                    borderRadius: '50%',
                    fontSize: '0.75rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 600
                  }}>
                    {activeFiltersCount}
                  </span>
                )}
              </button>

              <span style={{ fontSize: '0.875rem', color: '#6b7280' }}>
                <strong style={{ color: '#1f2937' }}>{pagination.total || products.length}</strong> products found
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {/* View Mode Toggle */}
              <div style={{
                display: 'flex',
                backgroundColor: '#f3f4f6',
                borderRadius: '0.5rem',
                padding: '0.25rem'
              }}>
                <button
                  onClick={() => setViewMode('grid')}
                  style={{
                    padding: '0.5rem',
                    borderRadius: '0.375rem',
                    border: 'none',
                    backgroundColor: viewMode === 'grid' ? 'white' : 'transparent',
                    color: viewMode === 'grid' ? '#038e95' : '#6b7280',
                    cursor: 'pointer',
                    boxShadow: viewMode === 'grid' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none'
                  }}
                >
                  <FiGrid size={18} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  style={{
                    padding: '0.5rem',
                    borderRadius: '0.375rem',
                    border: 'none',
                    backgroundColor: viewMode === 'list' ? 'white' : 'transparent',
                    color: viewMode === 'list' ? '#038e95' : '#6b7280',
                    cursor: 'pointer',
                    boxShadow: viewMode === 'list' ? '0 1px 2px rgba(0,0,0,0.1)' : 'none'
                  }}
                >
                  <FiList size={18} />
                </button>
              </div>

              {/* Sort Dropdown */}
              <select
                value={filters.sort}
                onChange={(e) => {
                  handleFilterChange('sort', e.target.value)
                  const params = new URLSearchParams(searchParams)
                  params.set('sort', e.target.value)
                  setSearchParams(params)
                }}
                className="input-field"
                style={{
                  width: 'auto',
                  minWidth: '160px',
                  padding: '0.625rem 2.5rem 0.625rem 1rem'
                }}
              >
                <option value="latest">Latest First</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="name">Name A-Z</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '4rem 2rem',
              backgroundColor: 'white',
              borderRadius: '1rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              <div className="loader"></div>
            </div>
          ) : products.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '4rem 2rem',
              backgroundColor: 'white',
              borderRadius: '1rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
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
                <FiSearch size={32} />
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#1f2937', marginBottom: '0.5rem' }}>
                No products found
              </h3>
              <p style={{ color: '#6b7280', marginBottom: '1.5rem' }}>
                Try adjusting your filters or search criteria
              </p>
              <button onClick={clearFilters} className="btn-primary">
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div style={{
                display: 'grid',
                gridTemplateColumns: viewMode === 'grid'
                  ? 'repeat(auto-fill, minmax(260px, 1fr))'
                  : '1fr',
                gap: '1.5rem'
              }}>
                {products.map((product, index) => (
                  <ProductCard key={product.id} product={product} index={index} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.last_page > 1 && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  marginTop: '2rem',
                  padding: '1rem',
                  backgroundColor: 'white',
                  borderRadius: '1rem',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}>
                  <button
                    onClick={() => handlePageChange(pagination.current_page - 1)}
                    disabled={pagination.current_page === 1}
                    style={{
                      width: '40px',
                      height: '40px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '0.5rem',
                      border: '1px solid #e5e7eb',
                      backgroundColor: 'white',
                      color: pagination.current_page === 1 ? '#d1d5db' : '#374151',
                      cursor: pagination.current_page === 1 ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <FiChevronLeft size={20} />
                  </button>

                  {Array.from({ length: pagination.last_page }, (_, i) => i + 1)
                    .filter(page => {
                      const current = pagination.current_page
                      return page === 1 || page === pagination.last_page ||
                             (page >= current - 1 && page <= current + 1)
                    })
                    .map((page, index, arr) => (
                      <div key={page} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {index > 0 && arr[index - 1] !== page - 1 && (
                          <span style={{ color: '#9ca3af', padding: '0 0.25rem' }}>...</span>
                        )}
                        <button
                          onClick={() => handlePageChange(page)}
                          style={{
                            minWidth: '40px',
                            height: '40px',
                            padding: '0 0.75rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '0.5rem',
                            border: pagination.current_page === page ? 'none' : '1px solid #e5e7eb',
                            backgroundColor: pagination.current_page === page ? '#038e95' : 'white',
                            color: pagination.current_page === page ? 'white' : '#374151',
                            fontWeight: pagination.current_page === page ? 600 : 400,
                            cursor: 'pointer'
                          }}
                        >
                          {page}
                        </button>
                      </div>
                    ))}

                  <button
                    onClick={() => handlePageChange(pagination.current_page + 1)}
                    disabled={pagination.current_page === pagination.last_page}
                    style={{
                      width: '40px',
                      height: '40px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '0.5rem',
                      border: '1px solid #e5e7eb',
                      backgroundColor: 'white',
                      color: pagination.current_page === pagination.last_page ? '#d1d5db' : '#374151',
                      cursor: pagination.current_page === pagination.last_page ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <FiChevronRight size={20} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {showFilters && (
        <div style={{
          position: 'fixed',
          inset: 0,
          zIndex: 1000
        }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(0,0,0,0.5)'
            }}
            onClick={() => setShowFilters(false)}
          />
          <div style={{
            position: 'absolute',
            right: 0,
            top: 0,
            height: '100%',
            width: '320px',
            maxWidth: '100%',
            backgroundColor: 'white',
            padding: '1.5rem',
            overflowY: 'auto',
            boxShadow: '-4px 0 20px rgba(0,0,0,0.15)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.5rem',
              paddingBottom: '1rem',
              borderBottom: '1px solid #e5e7eb'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '0.75rem',
                  backgroundColor: '#e0f2f1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#038e95'
                }}>
                  <FiFilter size={20} />
                </div>
                <h3 style={{ fontWeight: 700, fontSize: '1.125rem', color: '#1f2937' }}>Filters</h3>
              </div>
              <button
                onClick={() => setShowFilters(false)}
                style={{
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: 'none',
                  backgroundColor: '#f3f4f6',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  color: '#6b7280'
                }}
              >
                <FiX size={20} />
              </button>
            </div>

            {/* Search */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#374151', marginBottom: '0.5rem' }}>
                Search
              </label>
              <input
                type="text"
                placeholder="Search products..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="input-field"
              />
            </div>

            {/* Categories */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#374151', marginBottom: '0.75rem' }}>
                Categories
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <Link
                  to="/products"
                  onClick={() => setShowFilters(false)}
                  style={{
                    padding: '0.625rem 0.875rem',
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem',
                    color: !currentCategory ? '#038e95' : '#374151',
                    backgroundColor: !currentCategory ? '#e0f2f1' : 'transparent',
                    fontWeight: !currentCategory ? 600 : 400
                  }}
                >
                  All Products
                </Link>
                {categories.filter(c => !c.parent_id).map((category) => (
                  <Link
                    key={category.id}
                    to={`/category/${category.slug}`}
                    onClick={() => setShowFilters(false)}
                    style={{
                      padding: '0.625rem 0.875rem',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      color: currentCategory?.id === category.id ? '#038e95' : '#374151',
                      backgroundColor: currentCategory?.id === category.id ? '#e0f2f1' : 'transparent',
                      fontWeight: currentCategory?.id === category.id ? 600 : 400
                    }}
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#374151', marginBottom: '0.5rem' }}>
                Price Range (Rs.)
              </label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="number"
                  placeholder="Min"
                  value={filters.min_price}
                  onChange={(e) => handleFilterChange('min_price', e.target.value)}
                  className="input-field"
                  style={{ flex: 1 }}
                />
                <span style={{ color: '#9ca3af' }}>-</span>
                <input
                  type="number"
                  placeholder="Max"
                  value={filters.max_price}
                  onChange={(e) => handleFilterChange('max_price', e.target.value)}
                  className="input-field"
                  style={{ flex: 1 }}
                />
              </div>
            </div>

            {/* Checkboxes */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.875rem', color: '#374151', marginBottom: '0.75rem' }}>
                Availability
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  cursor: 'pointer',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '0.5rem',
                  backgroundColor: filters.in_stock ? '#e0f2f1' : 'transparent'
                }}>
                  <input
                    type="checkbox"
                    checked={filters.in_stock}
                    onChange={(e) => handleFilterChange('in_stock', e.target.checked)}
                    style={{ width: '18px', height: '18px', accentColor: '#038e95' }}
                  />
                  <span style={{ fontSize: '0.875rem', color: '#374151' }}>In Stock Only</span>
                </label>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  cursor: 'pointer',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '0.5rem',
                  backgroundColor: filters.on_sale ? '#fef3c7' : 'transparent'
                }}>
                  <input
                    type="checkbox"
                    checked={filters.on_sale}
                    onChange={(e) => handleFilterChange('on_sale', e.target.checked)}
                    style={{ width: '18px', height: '18px', accentColor: '#038e95' }}
                  />
                  <span style={{ fontSize: '0.875rem', color: '#374151' }}>On Sale</span>
                </label>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  cursor: 'pointer',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '0.5rem',
                  backgroundColor: filters.featured ? '#fce7f3' : 'transparent'
                }}>
                  <input
                    type="checkbox"
                    checked={filters.featured}
                    onChange={(e) => handleFilterChange('featured', e.target.checked)}
                    style={{ width: '18px', height: '18px', accentColor: '#038e95' }}
                  />
                  <span style={{ fontSize: '0.875rem', color: '#374151' }}>Featured Only</span>
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              gap: '0.75rem',
              paddingTop: '1rem',
              borderTop: '1px solid #e5e7eb',
              position: 'sticky',
              bottom: 0,
              backgroundColor: 'white',
              marginTop: 'auto'
            }}>
              <button onClick={applyFilters} className="btn-primary" style={{ flex: 1 }}>
                Apply Filters
              </button>
              <button onClick={clearFilters} className="btn-secondary" style={{ flex: 1 }}>
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Responsive Styles */}
      <style>{`
        @media (min-width: 1024px) {
          .filters-sidebar {
            display: block !important;
          }
        }
        @media (max-width: 1023px) {
          .mobile-filter-btn {
            display: flex !important;
          }
        }
        @media (max-width: 640px) {
          .container > div:last-of-type > div:last-child > div:first-child {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  )
}

export default Products
