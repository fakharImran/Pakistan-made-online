import { useState, useEffect } from 'react'
import { adminAPI } from '../../services/api'
import { toast } from 'react-toastify'
import { FiSettings, FiCreditCard, FiTruck, FiDollarSign } from 'react-icons/fi'

const Settings = () => {
  const [activeTab, setActiveTab] = useState('store')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [storeSettings, setStoreSettings] = useState({
    store_name: '',
    store_email: '',
    store_phone: '',
    store_address: '',
    store_city: '',
    currency: 'PKR',
    currency_symbol: 'Rs.',
    shipping_cost: 0,
    free_shipping_threshold: 0,
  })

  const [paymentSettings, setPaymentSettings] = useState({
    cod: { enabled: true },
    jazzcash: { enabled: false, merchant_id: '', sandbox: true },
    easypaisa: { enabled: false, store_id: '', sandbox: true },
    bank_transfer: {
      enabled: false,
      bank_name: '',
      account_title: '',
      account_number: '',
      iban: '',
    },
  })

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const [storeRes, paymentRes] = await Promise.all([
        adminAPI.getStoreSettings(),
        adminAPI.getPaymentSettings(),
      ])
      setStoreSettings(storeRes.data)
      setPaymentSettings(paymentRes.data)
    } catch (error) {
      console.log('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleStoreSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await adminAPI.updateStoreSettings(storeSettings)
      toast.success('Store settings saved')
    } catch (error) {
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const handlePaymentSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await adminAPI.updatePaymentSettings(paymentSettings)
      toast.success('Payment settings saved')
    } catch (error) {
      toast.error('Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px' }}>
        <div className="loader"></div>
      </div>
    )
  }

  const tabStyle = (isActive) => ({
    padding: '0.75rem 1.5rem',
    borderRadius: '0.5rem',
    fontWeight: 600,
    fontSize: '0.9375rem',
    cursor: 'pointer',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'all 0.2s ease',
    backgroundColor: isActive ? '#038e95' : 'white',
    color: isActive ? 'white' : '#6b7280',
    boxShadow: isActive ? '0 4px 12px rgba(3, 142, 149, 0.3)' : '0 1px 3px rgba(0,0,0,0.1)'
  })

  return (
    <div>
      {/* Page Header */}
      <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1f2937', marginBottom: '1.5rem' }}>Settings</h1>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button
          onClick={() => setActiveTab('store')}
          style={tabStyle(activeTab === 'store')}
        >
          <FiSettings size={18} /> Store Settings
        </button>
        <button
          onClick={() => setActiveTab('payment')}
          style={tabStyle(activeTab === 'payment')}
        >
          <FiCreditCard size={18} /> Payment Settings
        </button>
      </div>

      {/* Store Settings */}
      {activeTab === 'store' && (
        <form onSubmit={handleStoreSubmit}>
          {/* Store Information Card */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            padding: '1.5rem',
            marginBottom: '1.5rem'
          }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#1f2937', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FiSettings size={20} style={{ color: '#038e95' }} /> Store Information
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#374151' }}>
                  Store Name
                </label>
                <input
                  type="text"
                  value={storeSettings.store_name}
                  onChange={(e) => setStoreSettings({ ...storeSettings, store_name: e.target.value })}
                  className="input-field"
                  placeholder="My Store"
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#374151' }}>
                  Email
                </label>
                <input
                  type="email"
                  value={storeSettings.store_email}
                  onChange={(e) => setStoreSettings({ ...storeSettings, store_email: e.target.value })}
                  className="input-field"
                  placeholder="store@example.com"
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#374151' }}>
                  Phone
                </label>
                <input
                  type="text"
                  value={storeSettings.store_phone}
                  onChange={(e) => setStoreSettings({ ...storeSettings, store_phone: e.target.value })}
                  className="input-field"
                  placeholder="+92 300 1234567"
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#374151' }}>
                  City
                </label>
                <input
                  type="text"
                  value={storeSettings.store_city}
                  onChange={(e) => setStoreSettings({ ...storeSettings, store_city: e.target.value })}
                  className="input-field"
                  placeholder="Karachi"
                />
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#374151' }}>
                  Address
                </label>
                <textarea
                  value={storeSettings.store_address}
                  onChange={(e) => setStoreSettings({ ...storeSettings, store_address: e.target.value })}
                  rows="2"
                  className="input-field"
                  placeholder="Full store address..."
                />
              </div>
            </div>
          </div>

          {/* Shipping Card */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            padding: '1.5rem',
            marginBottom: '1.5rem'
          }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: '#1f2937', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FiTruck size={20} style={{ color: '#038e95' }} /> Shipping Settings
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#374151' }}>
                  Default Shipping Cost (Rs.)
                </label>
                <input
                  type="number"
                  value={storeSettings.shipping_cost}
                  onChange={(e) => setStoreSettings({ ...storeSettings, shipping_cost: e.target.value })}
                  min="0"
                  className="input-field"
                  placeholder="0"
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#374151' }}>
                  Free Shipping Threshold (Rs.)
                </label>
                <input
                  type="number"
                  value={storeSettings.free_shipping_threshold}
                  onChange={(e) => setStoreSettings({ ...storeSettings, free_shipping_threshold: e.target.value })}
                  min="0"
                  className="input-field"
                  placeholder="0 = disabled"
                />
                <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>
                  Set to 0 to disable free shipping
                </p>
              </div>
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </form>
      )}

      {/* Payment Settings */}
      {activeTab === 'payment' && (
        <form onSubmit={handlePaymentSubmit}>
          {/* Cash on Delivery */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            padding: '1.5rem',
            marginBottom: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '0.75rem',
                  backgroundColor: '#d1fae5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#059669'
                }}>
                  <FiDollarSign size={20} />
                </div>
                <div>
                  <h3 style={{ fontWeight: 700, color: '#1f2937' }}>Cash on Delivery</h3>
                  <p style={{ fontSize: '0.8125rem', color: '#6b7280' }}>Allow payment on delivery</p>
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={paymentSettings.cod?.enabled}
                  onChange={(e) => setPaymentSettings({
                    ...paymentSettings,
                    cod: { ...paymentSettings.cod, enabled: e.target.checked }
                  })}
                  style={{ width: '20px', height: '20px', accentColor: '#038e95' }}
                />
              </label>
            </div>
          </div>

          {/* JazzCash */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            padding: '1.5rem',
            marginBottom: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: paymentSettings.jazzcash?.enabled ? '1.25rem' : 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '0.75rem',
                  backgroundColor: '#fef3c7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#d97706',
                  fontWeight: 700,
                  fontSize: '0.875rem'
                }}>
                  JC
                </div>
                <div>
                  <h3 style={{ fontWeight: 700, color: '#1f2937' }}>JazzCash</h3>
                  <p style={{ fontSize: '0.8125rem', color: '#6b7280' }}>Mobile wallet payment</p>
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={paymentSettings.jazzcash?.enabled}
                  onChange={(e) => setPaymentSettings({
                    ...paymentSettings,
                    jazzcash: { ...paymentSettings.jazzcash, enabled: e.target.checked }
                  })}
                  style={{ width: '20px', height: '20px', accentColor: '#038e95' }}
                />
              </label>
            </div>
            {paymentSettings.jazzcash?.enabled && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#374151' }}>
                    Merchant ID
                  </label>
                  <input
                    type="text"
                    value={paymentSettings.jazzcash?.merchant_id || ''}
                    onChange={(e) => setPaymentSettings({
                      ...paymentSettings,
                      jazzcash: { ...paymentSettings.jazzcash, merchant_id: e.target.value }
                    })}
                    className="input-field"
                    placeholder="Your merchant ID"
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={paymentSettings.jazzcash?.sandbox}
                      onChange={(e) => setPaymentSettings({
                        ...paymentSettings,
                        jazzcash: { ...paymentSettings.jazzcash, sandbox: e.target.checked }
                      })}
                      style={{ width: '18px', height: '18px', accentColor: '#038e95' }}
                    />
                    <span style={{ fontSize: '0.9375rem', color: '#374151' }}>Sandbox Mode</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* EasyPaisa */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            padding: '1.5rem',
            marginBottom: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: paymentSettings.easypaisa?.enabled ? '1.25rem' : 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '0.75rem',
                  backgroundColor: '#dcfce7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#16a34a',
                  fontWeight: 700,
                  fontSize: '0.875rem'
                }}>
                  EP
                </div>
                <div>
                  <h3 style={{ fontWeight: 700, color: '#1f2937' }}>EasyPaisa</h3>
                  <p style={{ fontSize: '0.8125rem', color: '#6b7280' }}>Mobile wallet payment</p>
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={paymentSettings.easypaisa?.enabled}
                  onChange={(e) => setPaymentSettings({
                    ...paymentSettings,
                    easypaisa: { ...paymentSettings.easypaisa, enabled: e.target.checked }
                  })}
                  style={{ width: '20px', height: '20px', accentColor: '#038e95' }}
                />
              </label>
            </div>
            {paymentSettings.easypaisa?.enabled && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#374151' }}>
                    Store ID
                  </label>
                  <input
                    type="text"
                    value={paymentSettings.easypaisa?.store_id || ''}
                    onChange={(e) => setPaymentSettings({
                      ...paymentSettings,
                      easypaisa: { ...paymentSettings.easypaisa, store_id: e.target.value }
                    })}
                    className="input-field"
                    placeholder="Your store ID"
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={paymentSettings.easypaisa?.sandbox}
                      onChange={(e) => setPaymentSettings({
                        ...paymentSettings,
                        easypaisa: { ...paymentSettings.easypaisa, sandbox: e.target.checked }
                      })}
                      style={{ width: '18px', height: '18px', accentColor: '#038e95' }}
                    />
                    <span style={{ fontSize: '0.9375rem', color: '#374151' }}>Sandbox Mode</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Bank Transfer */}
          <div style={{
            backgroundColor: 'white',
            borderRadius: '1rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            padding: '1.5rem',
            marginBottom: '1.5rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: paymentSettings.bank_transfer?.enabled ? '1.25rem' : 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '0.75rem',
                  backgroundColor: '#dbeafe',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#2563eb'
                }}>
                  <FiCreditCard size={20} />
                </div>
                <div>
                  <h3 style={{ fontWeight: 700, color: '#1f2937' }}>Bank Transfer</h3>
                  <p style={{ fontSize: '0.8125rem', color: '#6b7280' }}>Direct bank transfer</p>
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={paymentSettings.bank_transfer?.enabled}
                  onChange={(e) => setPaymentSettings({
                    ...paymentSettings,
                    bank_transfer: { ...paymentSettings.bank_transfer, enabled: e.target.checked }
                  })}
                  style={{ width: '20px', height: '20px', accentColor: '#038e95' }}
                />
              </label>
            </div>
            {paymentSettings.bank_transfer?.enabled && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', paddingTop: '1rem', borderTop: '1px solid #e5e7eb' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#374151' }}>
                    Bank Name
                  </label>
                  <input
                    type="text"
                    value={paymentSettings.bank_transfer?.bank_name || ''}
                    onChange={(e) => setPaymentSettings({
                      ...paymentSettings,
                      bank_transfer: { ...paymentSettings.bank_transfer, bank_name: e.target.value }
                    })}
                    className="input-field"
                    placeholder="HBL, MCB, etc."
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#374151' }}>
                    Account Title
                  </label>
                  <input
                    type="text"
                    value={paymentSettings.bank_transfer?.account_title || ''}
                    onChange={(e) => setPaymentSettings({
                      ...paymentSettings,
                      bank_transfer: { ...paymentSettings.bank_transfer, account_title: e.target.value }
                    })}
                    className="input-field"
                    placeholder="Account holder name"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#374151' }}>
                    Account Number
                  </label>
                  <input
                    type="text"
                    value={paymentSettings.bank_transfer?.account_number || ''}
                    onChange={(e) => setPaymentSettings({
                      ...paymentSettings,
                      bank_transfer: { ...paymentSettings.bank_transfer, account_number: e.target.value }
                    })}
                    className="input-field"
                    placeholder="1234567890"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem', color: '#374151' }}>
                    IBAN
                  </label>
                  <input
                    type="text"
                    value={paymentSettings.bank_transfer?.iban || ''}
                    onChange={(e) => setPaymentSettings({
                      ...paymentSettings,
                      bank_transfer: { ...paymentSettings.bank_transfer, iban: e.target.value }
                    })}
                    className="input-field"
                    placeholder="PK..."
                  />
                </div>
              </div>
            )}
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Payment Settings'}
          </button>
        </form>
      )}
    </div>
  )
}

export default Settings
