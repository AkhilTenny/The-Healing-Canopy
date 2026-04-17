import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('opacity-100', 'translate-y-0');
          entry.target.classList.remove('opacity-0', 'translate-y-10');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => document.querySelectorAll('.reveal').forEach(el => observer.unobserve(el));
  }, []);

  return (
    <div className="bg-[#FBF8F1] text-[#2C3B2E] font-sans antialiased overflow-x-hidden min-h-screen">
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Lato:wght@300;400;700&display=swap');
          .font-serif { font-family: 'Playfair Display', serif; }
          .font-sans { font-family: 'Lato', sans-serif; }
          .hero-bg {
            background: linear-gradient(135deg, rgba(20, 40, 26, 0.9) 0%, rgba(38, 64, 45, 0.8) 100%), url('https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?q=80&w=2000&auto=format&fit=crop') center/cover;
          }
          .quote-bg {
            background: linear-gradient(rgba(20, 40, 26, 0.85), rgba(20, 40, 26, 0.85)), url('https://images.unsplash.com/photo-1511497584788-876760111969?q=80&w=2000&auto=format&fit=crop') center/cover fixed;
          }
          .glass-panel {
            background: rgba(251, 248, 241, 0.95);
            backdrop-filter: blur(12px);
          }
        `}
      </style>

      {/* Navbar */}
      {/* <nav className={`fixed w-full z-50 transition-all duration-500 \${scrolled ? 'glass-panel shadow-sm py-4' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex justify-between items-center">
          <Link to="/" className={`font-serif text-2xl md:text-3xl font-bold tracking-wide transition-colors \${scrolled ? 'text-[#14281A]' : 'text-[#FBF8F1]'}`}>
            The Healing Canopy
          </Link>
          <div className="hidden md:flex gap-8 items-center">
            {['Shop', 'Categories', 'Our Story', 'Journal'].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}\`} className={\`text-sm tracking-widest uppercase font-bold transition-colors \${scrolled ? 'text-[#2C3B2E] hover:text-[#C17A4D]' : 'text-[#FBF8F1] hover:text-[#E6B981]'}`}>
                {item}
              </a>
            ))}
          </div>
          <Link to="/cart" className={`px-6 py-2 rounded-full text-sm font-bold tracking-wide transition-all \${scrolled ? 'bg-[#14281A] text-[#FBF8F1] hover:bg-[#C17A4D]' : 'bg-[#FBF8F1] text-[#14281A] hover:bg-[#E6B981]'}`}>
            Cart (0)
          </Link>
        </div>
      </nav> */}

      <nav className="fixed top-0 w-full z-50 bg-[#1A1208]/95 backdrop-blur-md py-3.5 px-5 md:px-10 flex justify-between items-center border-b border-[#C8932A]">
        <div className="text-[#F0C060] text-xl md:text-2xl font-bold tracking-wide" style={{ fontFamily: "'Playfair Display', serif" }}>
          <div className='flex flex-row justify-center items-center'>
            <img src="/Logo.png" alt="" className='w-14' />
            <h1 className='text-2xl text-center ml-2'> The Healing Canopy</h1>
          </div>
        </div>
        <div className="hidden md:flex gap-8 items-center">

        </div>
        <Link to="/cart" className={`px-6 py-2 rounded-full text-sm font-bold tracking-wide transition-all \${scrolled ? 'bg-[#14281A] text-[#FBF8F1] hover:bg-[#C17A4D]' : 'bg-[#FBF8F1] text-[#14281A] hover:bg-[#E6B981]'}`}>
          Cart (0)
        </Link>
      </nav>



      {/* Hero Section */}
      <section className="hero-bg min-h-screen flex items-center justify-center relative px-6 text-center">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dust.png')] opacity-30 mix-blend-overlay"></div>
        <div className="relative z-10 max-w-4xl mx-auto pt-20 reveal opacity-0 translate-y-10 transition-all duration-1000">
          <span className="text-[#E6B981] tracking-[4px] uppercase text-sm md:text-base font-bold block mb-6">Welcome to the Sanctuary</span>
          <h1 className="text-5xl md:text-7xl lg:text-[5rem] font-serif font-bold text-[#FBF8F1] leading-[1.1] mb-8 drop-shadow-lg">
            Nature&apos;s Wisdom,<br />Delivered to Your Door
          </h1>
          <p className="text-lg md:text-xl text-[#D1D9D3] mb-10 max-w-2xl mx-auto font-light leading-relaxed">
            Discover the healing power of the forest. We curate premium herbal fruits, organic superfoods, and ancient plant medicines for your modern wellness journey.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-5">
            <a href="#shop" className="bg-[#C17A4D] hover:bg-[#A86438] text-white px-8 py-4 rounded-full text-lg font-bold transition-all shadow-[0_4px_20px_rgba(193,122,77,0.4)] hover:shadow-[0_6px_25px_rgba(193,122,77,0.6)] hover:-translate-y-1">
              Explore the Canopy
            </a>
            <a href="#about" className="glass-panel border border-[#FBF8F1]/30 hover:bg-[#FBF8F1] hover:text-[#14281A] text-[#FBF8F1] px-8 py-4 rounded-full text-lg font-bold transition-all hover:-translate-y-1">
              Our Philosophy
            </a>
          </div>
        </div>
      </section>

      {/* Categories */}
      {/* <section id="categories" className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="text-center mb-16 reveal opacity-0 translate-y-10 transition-all duration-1000">
          <span className="text-[#C17A4D] tracking-[3px] uppercase text-xs font-bold block mb-3">Botanical Collections</span>
          <h2 className="text-4xl md:text-5xl font-serif font-bold text-[#14281A]">Gifts from the Earth</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { title: "Herbal Teas", img: "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?q=80&w=600&auto=format&fit=crop" },
            { title: "Medicinal Fruits", img: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?q=80&w=600&auto=format&fit=crop" },
            { title: "Wellness Tonics", img: "https://images.unsplash.com/photo-1605244863945-812e96ebd130?q=80&w=600&auto=format&fit=crop" },
            { title: "Dried Herbs", img: "https://images.unsplash.com/photo-1596541604085-78c66e2c3496?q=80&w=600&auto=format&fit=crop" }
          ].map((cat, i) => (
            <div key={cat.title} className="group cursor-pointer reveal opacity-0 translate-y-10 transition-all duration-1000" style={{ transitionDelay: `${i * 150}ms` }}>
              <div className="relative overflow-hidden rounded-[2rem] aspect-[4/5] mb-6 shadow-md group-hover:shadow-xl transition-shadow duration-500">
                <div className="absolute inset-0 bg-[#14281A]/20 group-hover:bg-[#14281A]/10 transition-all duration-500 z-10"></div>
                <img src={cat.img} alt={cat.title} className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 ease-in-out" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-[#14281A] text-center group-hover:text-[#C17A4D] transition-colors">{cat.title}</h3>
            </div>
          ))}
        </div>
      </section> */}

      {/* Why Us */}
      <section id="our-story" className="bg-[#EAE4D3] py-20 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12 text-center md:text-left">
          <div className="md:w-1/3 reveal opacity-0 translate-y-10 transition-all duration-1000">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-shadow-lg text-black mb-4"><span className='text-black'>Why</span> The Healing Canopy</h2>
            <p className="text-[#4A5D4E] leading-relaxed text-lg">We source directly from nature, honoring centuries-old traditions to bring you purity, potency, and peace.</p>
          </div>
          <div className="md:w-2/3 grid grid-cols-1 sm:grid-cols-3 gap-8">
            {[
              { icon: "/productsPhotos/icons/organic.png", title: "100% Organic", desc: "Cultivated without synthetics, preserving the earth's natural harmony." },
              { icon: "/productsPhotos/icons/ethically.png", title: "Ethically Sourced", desc: "Wildcrafted and harvested with deep respect for local communities." },
              { icon: "/productsPhotos/icons/ancient.png", title: "Ancient Remedies", desc: "Time-tested botanicals rooted in global traditional medicine." }
            ].map((feature, i) => (
              <div key={feature.title} className="text-center reveal opacity-0 translate-y-10 transition-all duration-1000" style={{ transitionDelay: `\${i * 150}ms` }}>
                <div className="text-5xl flex w-full justify-center mb-5 text-[#14281A]"><img style={{ width: "10rem" }} src={feature.icon} alt={feature.title} /></div>
                <h4 className="font-serif font-bold text-xl text-[#14281A] mb-3">{feature.title}</h4>
                <p className="text-[0.95rem] text-[#4A5D4E] leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section id="shop" className="py-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-center sm:items-end mb-12 gap-6 reveal opacity-0 translate-y-10 transition-all duration-1000">
          <div className="text-center sm:text-left">
            <span className="text-[#C17A4D] tracking-[3px] uppercase text-xs font-bold block mb-3">Apothecary Favorites</span>
            <h2 className="text-4xl font-serif font-bold text-[#14281A]">Best Sellers</h2>
          </div>
          <a href="#" className="border-b border-[#14281A] text-[#14281A] pb-1 hover:text-[#C17A4D] hover:border-[#C17A4D] transition-colors font-bold uppercase tracking-wide text-xs">View All</a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {[
            { tag: "Adaptogen", name: "Ashwagandha Root Extract", price: "$28.00", img: "https://images.unsplash.com/photo-1611078500204-62e5352eb9ce?q=80&w=600&auto=format&fit=crop" },
            { tag: "Immunity", name: "Wildcrafted Elderberry", price: "$34.00", img: "https://images.unsplash.com/photo-1596485078590-fde5bc63fb34?q=80&w=600&auto=format&fit=crop" },
            { tag: "Vitality", name: "Dried Mahkota Dewa", price: "$22.00", img: "https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=600&auto=format&fit=crop", link: "/mahakota" }
          ].map((prod, i) => (
            <div key={prod.name} className="group reveal opacity-0 translate-y-10 transition-all duration-1000" style={{ transitionDelay: `${i * 150}ms` }}>
              <div className="bg-white rounded-[2rem] p-6 shadow-[0_4px_20px_rgba(20,40,26,0.05)] hover:shadow-[0_15px_40px_rgba(20,40,26,0.1)] transition-all duration-500 h-full flex flex-col">
                <Link to={prod.link || "#"} className="relative w-full h-72 mb-6 rounded-2xl overflow-hidden bg-[#FBF8F1] block group-hover:-translate-y-2 transition-transform duration-500">
                  <img src={prod.img} alt={prod.name} className="w-full h-full object-cover mix-blend-multiply group-hover:scale-110 transition-transform duration-700 ease-in-out" />
                  <span className="absolute top-4 left-4 bg-[#14281A] text-[#FBF8F1] text-[10px] uppercase tracking-widest px-4 py-1.5 rounded-full z-20 shadow-sm">{prod.tag}</span>
                </Link>
                <div className="flex flex-col flex-grow">
                  <Link to={prod.link || "#"} className="font-serif font-bold text-xl text-[#14281A] mb-3 hover:text-[#C17A4D] transition-colors">{prod.name}</Link>
                  <p className="text-sm text-[#4A5D4E] mb-6 flex-grow">Sustainably sourced and gently processed to retain maximum healing benefits.</p>
                  <div className="flex justify-between items-center mt-auto border-t border-[#FBF8F1] pt-4">
                    <span className="text-[#C17A4D] font-bold text-xl">{prod.price}</span>
                    <button className="bg-transparent border border-[#14281A] text-[#14281A] hover:bg-[#14281A] hover:text-[#FBF8F1] px-6 py-2.5 rounded-full text-sm font-bold transition-colors">
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quote Banner */}
      <section className="quote-bg py-32 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#14281A]/90 to-[#14281A]/70 mix-blend-multiply"></div>
        <div className="relative z-10 max-w-4xl mx-auto reveal opacity-0 translate-y-10 transition-all duration-1000">
          <p className="text-3xl md:text-5xl font-serif text-[#EAE4D3] leading-[1.4] mb-8 drop-shadow-md">
            &quot;In every walk with nature, one receives far more than he seeks.&quot;
          </p>
          <span className="text-[#E6B981] tracking-[4px] uppercase font-bold text-sm">— John Muir</span>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-24 px-6 bg-[#FBF8F1]">
        <div className="max-w-3xl mx-auto text-center reveal opacity-0 translate-y-10 transition-all duration-1000">
          <h2 className="text-3xl md:text-5xl font-serif font-bold text-[#14281A] mb-5">Join the Canopy</h2>
          <p className="text-[#4A5D4E] text-lg mb-10">Subscribe to receive exclusive botanical wisdom, holistic wellness tips, and early access to fresh harvests.</p>
          <form className="flex flex-col sm:flex-row gap-4 justify-center" onSubmit={(e) => e.preventDefault()}>
            <input type="email" placeholder="Enter your email address" className="px-8 py-4 rounded-full bg-white border border-[#D1D9D3] w-full sm:w-[60%] focus:outline-none focus:border-[#C17A4D] focus:ring-1 focus:ring-[#C17A4D] transition-all shadow-sm" required />
            <button type="submit" className="bg-[#14281A] hover:bg-[#C17A4D] text-[#FBF8F1] px-10 py-4 rounded-full font-bold tracking-wide transition-colors whitespace-nowrap shadow-md hover:shadow-lg hover:-translate-y-0.5">
              Subscribe
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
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
    </div>
  );
};

export default Home;
