import React from 'react'

function Footer() {
  return (
    <footer className="bg-[#14281A] text-[#D1D9D3] pt-20 pb-10 px-6 md:px-12">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-16 border-b border-[#2C3B2E] pb-16">
        <div className="md:col-span-1">
          <h2 className="font-serif text-2xl font-bold text-[#EAE4D3] mb-6">The Healing Canopy</h2>
          <p className="text-sm leading-relaxed mb-6 font-light">A sanctuary of natural healing. Ancient apothecary wisdom meeting modern sustainable wellness.</p>
        </div>
        <div>
          <h4 className="text-[#E6B981] font-bold uppercase tracking-[2px] text-xs mb-6">Shop</h4>
          <ul className="space-y-4 text-sm font-light">
            <li><a href="#" className="hover:text-[#EAE4D3] hover:translate-x-1 inline-block transition-transform">All Products</a></li>
            <li><a href="#" className="hover:text-[#EAE4D3] hover:translate-x-1 inline-block transition-transform">Adaptogens</a></li>
            <li><a href="#" className="hover:text-[#EAE4D3] hover:translate-x-1 inline-block transition-transform">Teas & Tonics</a></li>
            <li><a href="#" className="hover:text-[#EAE4D3] hover:translate-x-1 inline-block transition-transform">Superfoods</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-[#E6B981] font-bold uppercase tracking-[2px] text-xs mb-6">Information</h4>
          <ul className="space-y-4 text-sm font-light">
            <li><a href="#" className="hover:text-[#EAE4D3] hover:translate-x-1 inline-block transition-transform">Our Story</a></li>
            <li><a href="#" className="hover:text-[#EAE4D3] hover:translate-x-1 inline-block transition-transform">Journal</a></li>
            <li><a href="#" className="hover:text-[#EAE4D3] hover:translate-x-1 inline-block transition-transform">Contact Us</a></li>
            <li><a href="#" className="hover:text-[#EAE4D3] hover:translate-x-1 inline-block transition-transform">FAQ</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-[#E6B981] font-bold uppercase tracking-[2px] text-xs mb-6">Follow Us</h4>
          <ul className="space-y-4 text-sm font-light">
            <li><a href="#" className="hover:text-[#EAE4D3] hover:translate-x-1 inline-block transition-transform">Instagram</a></li>
            <li><a href="#" className="hover:text-[#EAE4D3] hover:translate-x-1 inline-block transition-transform">Pinterest</a></li>
            <li><a href="#" className="hover:text-[#EAE4D3] hover:translate-x-1 inline-block transition-transform">Facebook</a></li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-xs font-light">
        <p>© 2026 The Healing Canopy. All rights reserved.</p>
        <div className="flex gap-6 mt-4 md:mt-0">
          <Link to="/privacy-policy" className="hover:text-[#EAE4D3] transition-colors">Privacy Policy</Link>
          <Link to="/terms-and-conditions" className="hover:text-[#EAE4D3] transition-colors">Terms of Service</Link>
        </div>
      </div>
    </footer>
  )
}

export default Footer