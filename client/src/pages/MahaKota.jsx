import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserApi } from '@/actions/userApi';

const IndexPage = () => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const { getProductByName, createOrder } = useUserApi();
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  const [product, setProduct] = useState(null);
  const [variations, setVariations] = useState([]);
  const [activeQty, setActiveQty] = useState('');
  const [orderLoading, setOrderLoading] = useState(false);
  const orderDivRef = useRef(null);
  const navigate = useNavigate();

  const slides = [
    "productsPhotos/WhatsApp-Image-2023-02-26-at-10.59.24-AM-e1677390576111.webp",
    "productsPhotos/product-image.png",
    "productsPhotos/Whisk_53f41f30723389db89b40b16715e9b17dr.png"
  ];

  useEffect(() => {
    const slideInterval = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(slideInterval);
  }, [slides.length]);

  const moveSlide = (direction) => {
    setCurrentSlideIndex((prev) => {
      return (prev + direction + slides.length) % slides.length;
    });
  };

  useEffect(() => {
    window.scrollTo(0, 0)
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        setShowStickyBar(!entry.isIntersecting);
      });
    }, { threshold: 0.3 });

    if (orderDivRef.current) observer.observe(orderDivRef.current);
    return () => {
      if (orderDivRef.current) observer.unobserve(orderDivRef.current);
    };
  }, []);

  useEffect(() => {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove('opacity-0', 'translate-y-5');
          entry.target.classList.add('opacity-100', 'translate-y-0');
        }
      });
    }, { threshold: 0.1 });

    const elements = document.querySelectorAll('.reveal-on-scroll');
    elements.forEach(el => revealObserver.observe(el));
    return () => elements.forEach(el => revealObserver.unobserve(el));
  }, []);

  const toggleFaq = (index) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  async function fetchProduct() {
    try {
      const productData = await getProductByName('mahakota');
      setProduct(productData);

      // Parse the quantity data — it's stored as a JSON string inside an array
      let parsed = [];
      if (productData.quantity && Array.isArray(productData.quantity)) {
        productData.quantity.forEach((q) => {
          if (typeof q === 'string') {
            try {
              const items = JSON.parse(q);
              if (Array.isArray(items)) {
                parsed.push(...items);
              } else {
                parsed.push(items);
              }
            } catch { /* ignore parse errors */ }
          } else if (typeof q === 'object') {
            parsed.push(q);
          }
        });
      }

      setVariations(parsed);
      if (parsed.length > 0) {
        setActiveQty(parsed[0].quantity);
      }
    } catch (err) {
      console.error('Failed to fetch product:', err);
    }
  }

  const handleOrderNow = async () => {
    if (orderLoading) return;
    try {
      setOrderLoading(true);
      const orderStatus = await createOrder({ item: "mahakota", quantity: activeQty }, null);
      console.log("orderStatus", orderStatus);
      if (orderStatus && orderStatus.Order && orderStatus.Order.orderId) {
        navigate(`/verify-otp/${orderStatus.Order.orderId}`);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setOrderLoading(false);
    }
  }

  useEffect(() => {
    fetchProduct();
  }, []);

  const navLinks = [
    { name: 'About', href: '#about' },
    { name: 'For Diabetes', href: '#diabetes' },
    { name: 'Benefits', href: '#benefits' },
    { name: 'How to Use', href: '#howto' },
    { name: 'Order Now', href: '#order' }
  ];

  // Derive the active price from the selected quantity
  const activeVariation = variations.find(v => v.quantity === activeQty);
  const activePrice = activeVariation ? activeVariation.price : '';

  const benefits = [
    { icon: '💉', title: 'Controls Diabetes', desc: 'Lowers and stabilizes blood sugar levels naturally. Most sought-after benefit in traditional and modern herbal medicine.' },
    { icon: '❤️', title: 'Reduces Cholesterol', desc: 'Helps lower bad cholesterol (LDL) and improves overall cardiovascular health.' },
    { icon: '🔥', title: 'Anti-Inflammatory', desc: 'Reduces inflammation throughout the body, providing relief from joint pain, gout, and arthritis.' },
    { icon: '🦠', title: 'Antibacterial & Antiviral', desc: 'Natural antimicrobial properties help the body fight bacterial and viral infections.' },
    { icon: '🛡️', title: 'Boosts Immunity', desc: 'Strengthens the immune system, helping the body resist disease and recover faster from illness.' },
    { icon: '🌊', title: 'Improves Blood Circulation', desc: 'Stimulates healthy blood flow, increasing energy and vitality throughout the body.' },
    { icon: '🫁', title: 'Helps with Allergies', desc: 'Natural antihistamine-like properties that help calm allergic reactions and reduce symptoms.' },
    { icon: '🌡️', title: 'Lowers Fever', desc: 'Traditionally used to bring down high fevers and support recovery from illness quickly.' },
    { icon: '✨', title: 'Skin Health', desc: 'Anti-fungal and antibacterial properties support clear, healthy skin and treat conditions like eczema.' }
  ];

  const testimonials = [
    { stars: '★★★★★', text: 'My fasting blood sugar was above 200 for months. After 6 weeks of drinking Mahkota Dewa tea every morning, it came down to 130. Very happy with the results!', avatar: 'R', name: 'Ravi Kumar', loc: 'Kerala, India' },
    { stars: '★★★★★', text: 'My doctor was surprised at my last check-up. I have been using this for 2 months alongside my diet. Blood sugar is now well under control. Truly God\'s Crown!', avatar: 'S', name: 'Sujatha Nair', loc: 'Kochi, India' },
    { stars: '★★★★☆', text: 'Easy to prepare, mild taste. I mix it with a little honey. Have been using for 3 weeks and already feel more energetic and my sugar readings are improving.', avatar: 'A', name: 'Anwar Hussain', loc: 'Thrissur, India' }
  ];

  const faqs = [
    { q: 'How long before I see results for diabetes?', a: 'Most users begin to notice changes in blood sugar levels within 3–6 weeks of daily use. For best results, drink consistently every day alongside a balanced diet.' },
    { q: 'Can I use it along with my diabetes medication?', a: 'Please consult your doctor first if you are on prescribed diabetes medication. Mahkota Dewa is a natural supplement and can complement your treatment, but dosage adjustments may be needed.' },
    { q: 'How many slices do I use per serving?', a: 'We recommend 3–5 dried slices per 500ml of water. Boil for 10 minutes or soak in hot water for 20 minutes. Drink 1–2 cups per day.' },
    { q: 'Are there any side effects?', a: 'Mahkota Dewa is generally safe when used in recommended amounts. Some people may experience mild dizziness when starting. Avoid exceeding the recommended dose. Not recommended during pregnancy without medical advice.' },
    { q: 'How do I store the dried slices?', a: 'Store in a cool, dry place away from direct sunlight. Keep in an airtight container after opening. Shelf life is typically 12 months for properly dried and stored slices.' }
  ];

  return (
    <div className="bg-[#FDF6E3] text-[#2C1A08] overflow-x-hidden min-h-screen" style={{ fontFamily: "'Lato', sans-serif" }}>
      <style>
        {`
          html { scroll-behavior: smooth; }
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Lato:wght@300;400;700&display=swap');
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fadeUp {
            animation: fadeUp 1s ease both;
          }
        `}
      </style>

      {/* NAVBAR */}
      <nav className="fixed top-0 w-full z-50 bg-[#1A1208]/95 backdrop-blur-md py-3.5 px-5 md:px-10 flex justify-between items-center border-b border-[#C8932A]">
        <div className="text-[#F0C060] text-xl md:text-2xl font-bold tracking-wide" style={{ fontFamily: "'Playfair Display', serif" }}>
          <div className='flex flex-row justify-center items-center'>
            <img src="/Logo.png" alt="" className='w-14' />
            <h1 className='text-2xl text-center ml-2'> The Healing Canopy</h1>
          </div>
        </div>
        <div className="hidden md:flex">
          {navLinks.map((link) => (
            <a key={link.name} href={link.href} className="text-[#d4b896] no-underline ml-7 text-sm tracking-[1.5px] uppercase transition-colors duration-200 hover:text-[#F0C060]">
              {link.name}
            </a>
          ))}
        </div>
      </nav>

      {/* HERO */}
      <section className="  min-h-screen flex items-center justify-center relative overflow-hidden px-5 lg:pl-[8%] pt-20 pb-10"
        style={{ background: "radial-gradient(ellipse at 60% 50%, rgba(200, 147, 42, 0.18) 0%, transparent 60%), radial-gradient(ellipse at 20% 80%, rgba(45, 90, 27, 0.25) 0%, transparent 50%), linear-gradient(160deg, #0e0a03 0%, #1e1004 40%, #2a1a06 100%)" }}>

        <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, rgba(200, 147, 42, 0.06) 1px, transparent 1px)", backgroundSize: "40px 40px" }}></div>

        <div className=" lg:w-3/4 w-full text-left relative z-10 animate-fadeUp">
          <div className='flex flex-row w-full  justify-center'>
            <h2 className="text-[clamp(2.5rem,6vw,4rem)] lg:w-1/2 w-full text-center font-bold text-[#F0C060] leading-tight mb-5" style={{ fontFamily: "'Playfair Display', serif" }}>
              Control Your Diabetes Naturally
            </h2>
          </div>

          <div className='lg:flex flex-row'>


            <div className="lg:w-1/2">

              <h2 className="text-lg lg:text-2xl md:text-xl text-[#c8a97a] mb-8 tracking-wide">
                Mahkota Dewa (Dried Fruit Slices)
              </h2>



              <div className="w-full max-w-[500px] mb-8 border-2 border-[#C8932A] relative overflow-hidden block">
                <div className="flex transition-transform duration-500 ease-in-out w-full" style={{ transform: `translateX(-${currentSlideIndex * 100}%)` }}>
                  {slides.map((src, idx) => (
                    <img key={idx} src={src} alt="Mahkota Dewa Product" className="w-full h-[350px] shrink-0 object-cover block" />
                  ))}
                </div>
                <button className="absolute top-1/2 -translate-y-1/2 left-0 bg-black/50 text-[#F0C060] border-none px-4 py-2 cursor-pointer text-2xl transition-colors hover:bg-black/80" onClick={() => moveSlide(-1)}>&#10094;</button>
                <button className="absolute top-1/2 -translate-y-1/2 right-0 bg-black/50 text-[#F0C060] border-none px-4 py-2 cursor-pointer text-2xl transition-colors hover:bg-black/80" onClick={() => moveSlide(1)}>&#10095;</button>
              </div>
            </div>
            <div className='flex flex-col '>
              <div className="text-[1.8rem] flex-col text-white mb-5 flex h-full justify-center items-start
               gap-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                <div className="flex flex-col gap-1">
                  {activeVariation && activeVariation.mrp && Number(activeVariation.mrp) > Number(activePrice) && (
                    <div className="flex items-center gap-3">
                      <span className="text-[#888] text-[1.1rem] line-through">₹{activeVariation.mrp}</span>
                      <span className="bg-[#2D5A1B] text-white text-xs font-bold px-2.5 py-1 rounded-full tracking-wide">
                        {Math.round(((activeVariation.mrp - activePrice) / activeVariation.mrp) * 100)}% OFF
                      </span>
                    </div>
                  )}
                  <div className="flex items-baseline gap-2">
                    <span className="text-[#F0C060] font-bold text-[2.2rem]">₹{activePrice || '—'}</span>
                    {activeQty && <span className="text-base text-[#c8a97a]" style={{ fontFamily: "'Lato', sans-serif" }}>per {activeQty}</span>}
                  </div>
                </div>

                <div className="mb-9">
                  <span className="block text-[#c8a97a] text-[0.9rem] mb-3 uppercase tracking-wide">Quantity:</span>
                  <div className="flex justify-start gap-4 flex-wrap">
                    {variations.map((v) => (
                      <button
                        key={v.quantity}
                        onClick={() => setActiveQty(v.quantity)}
                        className={`bg-transparent border border-[#C8932A] text-lg px-6 py-2 rounded-full  font-bold cursor-pointer transition-all duration-300 hover:bg-[#1A1208] ] ${activeQty === v.quantity ? 'bg-[#9e5900] hover:bg-[#9e5900] text-[#000000] text-3xl' : 'hover:text-[#F0C060'}`}
                      >
                        {v.quantity}
                        {console.log(activeQty)}
                      </button>
                    ))}
                  </div>
                </div>


                <div ref={orderDivRef} className="w-full lg:w-[500px] flex justify-center lg:justify-start">
                  <a onClick={handleOrderNow} className={`inline-block cursor-pointer bg-transparent border-2 border-[#C8932A] text-[#F0C060] font-bold text-lg px-12 py-3.5 rounded-full no-underline tracking-wide transition-all duration-300 hover:bg-[#C8932A] hover:text-[#1A1208] hover:shadow-[0_0_20px_rgba(200,147,42,0.4)] ${orderLoading ? 'opacity-50 pointer-events-none' : ''}`}>
                    {orderLoading ? 'Creating Order...' : 'Order Now'}
                  </a>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* STICKY ORDER BAR */}
      <div className={`fixed bottom-0 left-0 right-0 z-[99] bg-[#1A1208]/95 backdrop-blur-md border-t border-[#C8932A] py-3.5 px-5 flex justify-center items-center transition-all duration-500 ease-in-out ${showStickyBar ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'}`}>
        <a href="#order" className="bg-[#C8932A] text-[#1A1208] px-12 py-3 text-base rounded-full shadow-[0_0_20px_rgba(200,147,42,0.3)] font-bold transition-all hover:bg-[#F0C060]">
          Order Now
        </a>
      </div>

      {/* WHAT IS IT */}
      <section id="about" className="bg-white border-t-4 border-[#C8932A] py-16 md:py-[90px] px-5 md:px-10">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-[60px] items-center">
          <div className='order-2 lg:order-1'>
            <span className="text-[0.7rem] tracking-[3px] uppercase text-[#C8932A] mb-3 block">The Plant</span>
            <h2 className="text-[clamp(2rem,4vw,3rem)] leading-tight mb-5 text-[#2C1A08]" style={{ fontFamily: "'Playfair Display', serif" }}>What is Mahkota Dewa?</h2>
            <p className="text-[1.05rem] leading-[1.85] text-[#4a3828] mb-4">Mahkota Dewa, meaning <strong>"God's Crown"</strong> in Indonesian, is a tropical medicinal fruit scientifically known as <em>Phaleria macrocarpa</em>. Native to Java and Papua, Indonesia, it has been used as a powerful natural remedy for over 700 years.</p>
            <p className="text-[1.05rem] leading-[1.85] text-[#4a3828] mb-4">Every part of the plant — its leaves, fruit, skin, and seeds — is packed with antioxidants, flavonoids, and alkaloids that give it extraordinary healing properties.</p>
            <p className="text-[1.05rem] leading-[1.85] text-[#4a3828]">Today, it is used across Asia as a trusted herbal remedy, especially for managing diabetes and metabolic health conditions.</p>
          </div>
          <div className=" order-1 lg:order-2 bg-gradient-to-br from-[#2D5A1B] to-[#1a3a10] rounded-2xl py-12 px-10 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_40%,rgba(200,147,42,0.15),transparent_60%)]"></div>
            <img className="w-full block mb-4 relative z-10" src="productsPhotos/Whisk_53f41f30723389db89b40b16715e9b17dr-removebg-preview.png" alt="Icon" />
            <div className="text-[#F0C060] text-2xl md:text-[1.6rem] font-bold relative z-10" style={{ fontFamily: "'Playfair Display', serif" }}>Mahkota Dewa</div>
            <div className="text-[#7aaa60] italic text-sm mt-1 relative z-10">Phaleria macrocarpa</div>
            <div className="inline-block mt-5 bg-[#C8932A]/15 border border-[#C8932A]/30 text-[#c8a060] py-1.5 px-4 rounded-full text-xs tracking-wide relative z-10">📍 Native to Java & Papua, Indonesia</div>
          </div>
        </div>
      </section>

      {/* DIABETES SECTION */}
      <section id="diabetes" className="py-16 md:py-[90px] px-5 md:px-10 relative overflow-hidden text-white" style={{ background: "linear-gradient(160deg, #0e0a03, #1e1a08)" }}>
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[#C8932A] to-transparent"></div>
        <div className="max-w-[1100px] mx-auto">
          <span className="text-[0.7rem] tracking-[3px] uppercase text-[#C8932A] mb-3 block">Why It Works for Diabetes</span>
          <h2 className="text-[clamp(2rem,4vw,3rem)] leading-tight mb-5 text-white" style={{ fontFamily: "'Playfair Display', serif" }}>How Mahkota Dewa Helps <span className="text-[#F0C060]">Control Blood Sugar</span></h2>
          <p className="text-[#c8a97a] text-[1.05rem] leading-[1.75] max-w-[640px] mb-12">Mahkota Dewa contains powerful bioactive compounds that work together to naturally lower, stabilize, and manage blood sugar levels — making it one of nature's most trusted remedies for diabetes support.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/5 border border-[#C8932A]/20 rounded-xl py-7 px-6 transition-all duration-300 hover:border-[#C8932A] hover:bg-[#C8932A]/10 reveal-on-scroll opacity-0 translate-y-5 transition-transform">
              <span className="text-3xl mb-3.5 block">🩸</span>
              <h3 className="text-[#F0C060] text-lg mb-2.5" style={{ fontFamily: "'Playfair Display', serif" }}>Lowers Blood Sugar</h3>
              <p className="text-[#a08870] text-[0.92rem] leading-relaxed">Active compounds in the fruit stimulate insulin production and reduce glucose absorption in the bloodstream, helping bring sugar levels down naturally.</p>
            </div>
            <div className="bg-white/5 border border-[#C8932A]/20 rounded-xl py-7 px-6 transition-all duration-300 hover:border-[#C8932A] hover:bg-[#C8932A]/10 reveal-on-scroll opacity-0 translate-y-5 transition-transform">
              <span className="text-3xl mb-3.5 block">🛡️</span>
              <h3 className="text-[#F0C060] text-lg mb-2.5" style={{ fontFamily: "'Playfair Display', serif" }}>Powerful Antioxidants</h3>
              <p className="text-[#a08870] text-[0.92rem] leading-relaxed">Rich in flavonoids and polyphenols that protect pancreatic cells from oxidative damage — the cells responsible for producing insulin in your body.</p>
            </div>
            <div className="bg-white/5 border border-[#C8932A]/20 rounded-xl py-7 px-6 transition-all duration-300 hover:border-[#C8932A] hover:bg-[#C8932A]/10 reveal-on-scroll opacity-0 translate-y-5 transition-transform">
              <span className="text-3xl mb-3.5 block">⚖️</span>
              <h3 className="text-[#F0C060] text-lg mb-2.5" style={{ fontFamily: "'Playfair Display', serif" }}>Stabilizes Cholesterol</h3>
              <p className="text-[#a08870] text-[0.92rem] leading-relaxed">Helps reduce bad LDL cholesterol and triglycerides — key metabolic factors that are closely linked to Type 2 diabetes and heart health.</p>
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section id="benefits" className="bg-[#FDF6E3] py-16 md:py-[90px] px-5 md:px-10">
        <div className="max-w-[1100px] mx-auto">
          <span className="text-[0.7rem] tracking-[3px] uppercase text-[#C8932A] mb-3 block">Full Health Benefits</span>
          <h2 className="text-[clamp(2rem,4vw,3rem)] leading-tight mb-5 text-[#2C1A08]" style={{ fontFamily: "'Playfair Display', serif" }}>9 Proven Health Benefits of Mahkota Dewa</h2>
          <div className="grid grid-cols-1 md:grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-5 mt-12">
            {benefits.map((b, i) => (
              <div key={i} className="bg-white border-l-4 border-[#C8932A] rounded-r-xl py-6 px-5 shadow-[0_2px_20px_rgba(0,0,0,0.06)] flex gap-4 items-start transition-all duration-200 hover:translate-x-1 hover:shadow-[0_4px_30px_rgba(0,0,0,0.1)] reveal-on-scroll opacity-0 translate-y-5">
                <span className="text-3xl shrink-0">{b.icon}</span>
                <div>
                  <div className="font-bold text-[#3D2408] mb-1.5 text-base" style={{ fontFamily: "'Playfair Display', serif" }}>{b.title}</div>
                  <div className="text-[0.88rem] text-[#7A6248] leading-relaxed">{b.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW TO USE */}
      <section id="howto" className="bg-[#2D5A1B] text-white relative py-16 md:py-[90px] px-5 md:px-10">
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-[#C8932A] to-transparent"></div>
        <div className="max-w-[900px] mx-auto text-center">
          <span className="text-[0.7rem] tracking-[3px] uppercase text-[#F0C060] mb-3 block">Simple & Easy</span>
          <h2 className="text-[clamp(2rem,4vw,3rem)] leading-tight mb-5 text-white" style={{ fontFamily: "'Playfair Display', serif" }}>How to Use Dried Mahkota Dewa</h2>
          <p className="text-[#a8c890] text-base mt-2.5">Just 3 simple steps — no complicated preparation needed</p>

          <div className="flex flex-col md:flex-row gap-6 md:gap-0 mt-12 relative">
            <div className="hidden md:block absolute top-8 left-[calc(16.67%+24px)] right-[calc(16.67%+24px)] h-0.5 bg-[#C8932A]/30 z-0"></div>

            <div className="flex-1 text-center px-3 relative z-10 reveal-on-scroll opacity-0 translate-y-5 transition-transform duration-500 delay-100">
              <div className="w-16 h-16 bg-gradient-to-br from-[#C8932A] to-[#a06d10] rounded-full flex items-center justify-center text-2xl font-black text-white mx-auto mb-4 shadow-[0_4px_20px_rgba(200,147,42,0.4)]" style={{ fontFamily: "'Playfair Display', serif" }}>1</div>
              <h3 className="text-[#F0C060] text-[0.95rem] mb-2 font-bold">Take 3–5 Slices</h3>
              <p className="text-[#a8c890] text-sm leading-relaxed">Take 3 to 5 dried Mahkota Dewa slices from the pack</p>
            </div>

            <div className="flex-1 text-center px-3 relative z-10 reveal-on-scroll opacity-0 translate-y-5 transition-transform duration-500 delay-200">
              <div className="w-16 h-16 bg-gradient-to-br from-[#C8932A] to-[#a06d10] rounded-full flex items-center justify-center text-2xl font-black text-white mx-auto mb-4 shadow-[0_4px_20px_rgba(200,147,42,0.4)]" style={{ fontFamily: "'Playfair Display', serif" }}>2</div>
              <h3 className="text-[#F0C060] text-[0.95rem] mb-2 font-bold">Boil or Soak</h3>
              <p className="text-[#a8c890] text-sm leading-relaxed">Add to 500ml hot water. Boil for 10 mins OR soak in warm water for 20 mins</p>
            </div>

            <div className="flex-1 text-center px-3 relative z-10 reveal-on-scroll opacity-0 translate-y-5 transition-transform duration-500 delay-300">
              <div className="w-16 h-16 bg-gradient-to-br from-[#C8932A] to-[#a06d10] rounded-full flex items-center justify-center text-2xl font-black text-white mx-auto mb-4 shadow-[0_4px_20px_rgba(200,147,42,0.4)]" style={{ fontFamily: "'Playfair Display', serif" }}>3</div>
              <h3 className="text-[#F0C060] text-[0.95rem] mb-2 font-bold">Drink Daily</h3>
              <p className="text-[#a8c890] text-sm leading-relaxed">Drink 1–2 cups per day, preferably in the morning and before bed</p>
            </div>
          </div>

          <p className="text-[#7a9a68] text-[0.82rem] mt-10">💡 Best results seen after consistent use of 4–8 weeks. Always consult your doctor if on diabetes medication.</p>
        </div>
      </section>

      {/* PRODUCT ORDER */}
      <section id="order" className="bg-white py-16 md:py-[90px] px-5 md:px-10">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-[1fr_1.2fr] gap-8 md:gap-[60px] items-center">
          <div className="bg-gradient-to-br from-[#f5e8d0] to-[#edd5a8] rounded-[20px] py-[52px] px-10 text-center relative">
            <div className="absolute top-5 right-5 bg-[#2D5A1B] text-white text-[0.65rem] tracking-[1.5px] py-1.5 px-3 rounded-full font-bold">100% NATURAL</div>
            <img className="w-32 md:w-48 mx-auto block mb-3" src="productsPhotos/product-image-removebg-preview (1).png" alt="Product" />
            <div className="text-xl md:text-[1.5rem] text-[#3D2408] font-bold" style={{ fontFamily: "'Playfair Display', serif" }}>Dried Mahkota Dewa Slices</div>
            <div className="text-[#7A6248] text-[0.85rem] mt-1.5">Sun-dried · Premium Quality · Ready to Brew</div>
          </div>

          <div>
            <span className="text-[0.7rem] tracking-[3px] uppercase text-[#C8932A] mb-3 block">Our Product</span>
            <h2 className="text-[clamp(2rem,4vw,3rem)] leading-tight mb-5 text-[#3D2408]" style={{ fontFamily: "'Playfair Display', serif" }}>Premium Dried Mahkota Dewa</h2>
            <p className="text-[1rem] text-[#7A6248] leading-[1.8] mb-7">Our Mahkota Dewa is carefully sun-dried and packed to preserve maximum potency. No additives, no preservatives — just pure, natural God's Crown fruit, ready for you to brew at home.</p>

            <ul className="list-none mb-9">
              {[
                '100% natural — no chemicals or additives',
                'Sun-dried to preserve active compounds',
                'Ready to mix with hot water instantly',
                'Premium quality, carefully sorted slices',
                'Freshly packed for maximum potency',
                'Ideal for daily diabetes management support'
              ].map((ft, i) => (
                <li key={i} className="py-2.5 border-b border-[#f0e8d8] flex items-center gap-3 text-[0.95rem] text-[#2C1A08]">
                  <span className="bg-[#2D5A1B] text-white w-5 h-5 rounded-full flex items-center justify-center text-[0.7rem] font-black shrink-0">✓</span>
                  {ft}
                </li>
              ))}
            </ul>


          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-[#FDF6E3] py-16 md:py-[90px] px-5 md:px-10">
        <div className="max-w-[1100px] mx-auto">
          <span className="text-[0.7rem] tracking-[3px] uppercase text-[#C8932A] mb-3 block">Customer Stories</span>
          <h2 className="text-[clamp(2rem,4vw,3rem)] leading-tight mb-5 text-[#2C1A08]" style={{ fontFamily: "'Playfair Display', serif" }}>What Our Customers Say</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-white rounded-[16px] p-7 shadow-[0_2px_20px_rgba(0,0,0,0.06)] relative reveal-on-scroll opacity-0 translate-y-5 transition-transform duration-500" style={{ transitionDelay: `${i * 100}ms` }}>
                <div className="absolute top-4 left-5 text-[4rem] text-[#F0C060] opacity-40 leading-none" style={{ fontFamily: "'Playfair Display', serif" }}>"</div>
                <div className="text-[#C8932A] text-[0.85rem] mb-1 relative z-10">{t.stars}</div>
                <p className="text-[0.95rem] leading-[1.7] text-[#2C1A08] mb-5 pt-6 relative z-10">{t.text}</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C8932A] to-[#2D5A1B] flex items-center justify-center text-white font-bold text-sm shrink-0">{t.avatar}</div>
                  <div>
                    <div className="font-bold text-[0.9rem] text-[#3D2408]">{t.name}</div>
                    <div className="text-[0.78rem] text-[#7A6248]">{t.loc}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white py-16 md:py-[90px] px-5 md:px-10">
        <div className="max-w-[750px] mx-auto">
          <span className="text-[0.7rem] tracking-[3px] uppercase text-[#C8932A] mb-3 block">Common Questions</span>
          <h2 className="text-[clamp(2rem,4vw,3rem)] leading-tight mb-9 text-[#2C1A08]" style={{ fontFamily: "'Playfair Display', serif" }}>Frequently Asked Questions</h2>

          <div>
            {faqs.map((faq, i) => (
              <div key={i} className="border-b border-[#f0e0c8] py-5 cursor-pointer" onClick={() => toggleFaq(i)}>
                <div className="font-bold text-[#3D2408] text-base flex justify-between items-center gap-3">
                  {faq.q}
                  <span className={`text-[#C8932A] text-xl transition-transform duration-300 ${openFaqIndex === i ? 'rotate-45' : ''}`}>+</span>
                </div>
                <div className={`text-[0.93rem] text-[#7A6248] leading-[1.75] overflow-hidden transition-all duration-400 ease-in-out ${openFaqIndex === i ? 'max-h-[200px] pt-3' : 'max-h-0'}`}>
                  {faq.a}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* DISCLAIMER */}
      <div className="bg-[#f5ede0] py-7 px-5 md:px-10 border-t-2 border-[#e0c898]">
        <p className="max-w-[900px] mx-auto text-[0.78rem] text-[#7A6248] leading-[1.7] text-center">
          <strong className="text-[#3D2408]">⚠️ Important Disclaimer:</strong> Mahkota Dewa is a traditional herbal supplement and is not a substitute for prescribed medication or professional medical advice. This product is not intended to diagnose, treat, cure, or prevent any disease. Results may vary. If you are diabetic and taking medication, please consult your healthcare provider before use. Do not stop or alter your prescribed medication without medical advice.
        </p>
      </div>

      {/* FOOTER */}
      <footer className="bg-[#1A1208] pb-24 text-[#8a7060] text-center p-10">
        <div className="text-[#F0C060]  text-2xl mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>🌿 Mahkota Dewa</div>
        <p className="text-sm">God's Crown — Nature's Gift for Your Health</p>
        <p className="mt-3 text-xs">© 2025 Mahkota Dewa. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default IndexPage;
