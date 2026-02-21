import { Link } from 'react-router-dom'
import { FiFacebook, FiInstagram, FiTwitter, FiPhone, FiMail, FiMapPin } from 'react-icons/fi'

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-auto">
      <div className="container py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-white text-2xl font-bold mb-4">PMO</h3>
            <p className="text-sm mb-4 leading-relaxed">
              Pakistan Made Online - Your trusted source for physiotherapy and healthcare products in Pakistan.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <FiFacebook size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <FiInstagram size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <FiTwitter size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/products" className="text-gray-400 no-underline hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/products?featured=true" className="text-gray-400 no-underline hover:text-white transition-colors">
                  Featured Products
                </Link>
              </li>
              <li>
                <Link to="/products?on_sale=true" className="text-gray-400 no-underline hover:text-white transition-colors">
                  Sale Items
                </Link>
              </li>
              <li>
                <Link to="/account" className="text-gray-400 no-underline hover:text-white transition-colors">
                  My Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-white font-semibold mb-4">Categories</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/products?category=electrotherapy" className="text-gray-400 no-underline hover:text-white transition-colors">
                  Electrotherapy
                </Link>
              </li>
              <li>
                <Link to="/products?category=physiotherapy-products" className="text-gray-400 no-underline hover:text-white transition-colors">
                  Physiotherapy Products
                </Link>
              </li>
              <li>
                <Link to="/products?category=healthcare-products" className="text-gray-400 no-underline hover:text-white transition-colors">
                  Healthcare Products
                </Link>
              </li>
              <li>
                <Link to="/products?category=gym-fitness" className="text-gray-400 no-underline hover:text-white transition-colors">
                  Gym & Fitness
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm">
                <FiPhone size={16} />
                <span>+92 300 1234567</span>
              </li>
              <li className="flex items-center gap-2 text-sm">
                <FiMail size={16} />
                <span>info@pmo.pk</span>
              </li>
              <li className="flex items-start gap-2 text-sm">
                <FiMapPin size={16} className="mt-0.5" />
                <span>Lahore, Pakistan</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="border-t border-gray-700 mt-8 pt-8">
          <div className="flex flex-col items-center gap-4">
            <p className="text-sm">We Accept:</p>
            <div className="flex gap-3 items-center flex-wrap justify-center">
              <span className="bg-red-600 text-white px-3 py-1.5 rounded-md text-sm font-semibold">
                JazzCash
              </span>
              <span className="bg-green-600 text-white px-3 py-1.5 rounded-md text-sm font-semibold">
                EasyPaisa
              </span>
              <span className="bg-blue-600 text-white px-3 py-1.5 rounded-md text-sm font-semibold">
                COD
              </span>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} PMO - Pakistan Made Online. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
