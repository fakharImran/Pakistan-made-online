import { Link, useParams } from 'react-router-dom'
import { FiCheckCircle } from 'react-icons/fi'

const OrderSuccess = () => {
  const { orderNumber } = useParams()

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-lg mx-auto text-center">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <FiCheckCircle className="mx-auto text-green-500" size={80} />

          <h1 className="text-2xl font-bold mt-6 mb-2">Order Placed Successfully!</h1>
          <p className="text-gray-600 mb-6">
            Thank you for your order. We have received your order and will process it soon.
          </p>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-500">Order Number</p>
            <p className="text-xl font-bold text-[#038e95]">{orderNumber}</p>
          </div>

          <p className="text-sm text-gray-500 mb-6">
            A confirmation email has been sent to your email address with order details.
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link to="/account?tab=orders" className="flex-1 btn-primary text-center">
              View Orders
            </Link>
            <Link to="/products" className="flex-1 btn-secondary text-center">
              Continue Shopping
            </Link>
          </div>
        </div>

        {/* What happens next */}
        <div className="mt-8 bg-white rounded-lg shadow p-6 text-left">
          <h2 className="font-bold mb-4">What happens next?</h2>
          <ol className="space-y-3 text-sm text-gray-600">
            <li className="flex gap-3">
              <span className="w-6 h-6 bg-[#038e95] text-white rounded-full flex items-center justify-center text-xs flex-shrink-0">1</span>
              <span>You will receive an order confirmation email shortly.</span>
            </li>
            <li className="flex gap-3">
              <span className="w-6 h-6 bg-[#038e95] text-white rounded-full flex items-center justify-center text-xs flex-shrink-0">2</span>
              <span>Our team will process your order within 24-48 hours.</span>
            </li>
            <li className="flex gap-3">
              <span className="w-6 h-6 bg-[#038e95] text-white rounded-full flex items-center justify-center text-xs flex-shrink-0">3</span>
              <span>You will receive tracking information once your order ships.</span>
            </li>
            <li className="flex gap-3">
              <span className="w-6 h-6 bg-[#038e95] text-white rounded-full flex items-center justify-center text-xs flex-shrink-0">4</span>
              <span>Delivery typically takes 3-5 business days.</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  )
}

export default OrderSuccess
