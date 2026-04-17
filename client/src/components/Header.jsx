import React from 'react'
import Logo from "/Logo.png"

function Header() {
  return (
    <nav className="fixed top-0 w-full z-50 bg-[#1A1208]/95 backdrop-blur-md py-3.5 px-5 md:px-10 flex justify-between items-center border-b border-[#C8932A]">
      <div className="text-[#F0C060] text-xl md:text-2xl font-bold tracking-wide" style={{ fontFamily: "'Playfair Display', serif" }}>
        <img src="/Logo.png" alt="" />
        The Healing Canopy
      </div>
      <div className="hidden md:flex gap-8 items-center">

      </div>
      <Link to="/cart" className={`px-6 py-2 rounded-full text-sm font-bold tracking-wide transition-all \${scrolled ? 'bg-[#14281A] text-[#FBF8F1] hover:bg-[#C17A4D]' : 'bg-[#FBF8F1] text-[#14281A] hover:bg-[#E6B981]'}`}>
        Cart (0)
      </Link>
    </nav>
  )
}

export default Header