import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useKartContext } from '../../context/KartContext';

function PaymentSuccess() {
  const navigate = useNavigate();
  const { clearKart } = useKartContext();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    clearKart();

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate('/');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navigate, clearKart]);

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden" style={{ fontFamily: "'Lato', sans-serif" }}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Lato:wght@300;400;700&display=swap');
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes checkPop {
            0% { transform: scale(0); opacity: 0; }
            50% { transform: scale(1.2); }
            100% { transform: scale(1); opacity: 1; }
          }
          @keyframes ringPulse {
            0% { box-shadow: 0 0 0 0 rgba(45, 90, 27, 0.5); }
            70% { box-shadow: 0 0 0 25px rgba(45, 90, 27, 0); }
            100% { box-shadow: 0 0 0 0 rgba(45, 90, 27, 0); }
          }
          @keyframes shimmer {
            0% { background-position: -200% center; }
            100% { background-position: 200% center; }
          }
          .animate-fadeUp { animation: fadeUp 0.8s ease both; }
          .animate-check { animation: checkPop 0.6s ease 0.3s both; }
          .animate-ring { animation: ringPulse 2s ease-in-out infinite; }
          .shimmer-text {
            background: linear-gradient(90deg, #F0C060 0%, #fff8e0 50%, #F0C060 100%);
            background-size: 200% auto;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            animation: shimmer 3s linear infinite;
          }
        `}
      </style>

      {/* NAVBAR */}
      <nav className="fixed top-0 w-full z-50 bg-[#1A1208]/95 backdrop-blur-md py-3.5 px-5 md:px-10 flex justify-between items-center border-b border-[#C8932A]">
        <a href="/" className="text-[#F0C060] text-xl md:text-2xl font-bold tracking-wide no-underline" style={{ fontFamily: "'Playfair Display', serif" }}>
          <div className='flex flex-row justify-center items-center'>
            <img src="/Logo.png" alt="" className='w-14' />
            <h1 className='text-2xl text-center ml-2'> The Healing Canopy</h1>
          </div>
        </a>
      </nav>

      {/* MAIN CONTENT */}
      <main className="flex-grow flex items-center justify-center px-4 pt-24 pb-16"
        style={{ background: "radial-gradient(ellipse at 60% 50%, rgba(200, 147, 42, 0.12) 0%, transparent 60%), radial-gradient(ellipse at 20% 80%, rgba(45, 90, 27, 0.15) 0%, transparent 50%), linear-gradient(160deg, #0e0a03 0%, #1e1004 40%, #2a1a06 100%)" }}>

        <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, rgba(200, 147, 42, 0.04) 1px, transparent 1px)", backgroundSize: "40px 40px" }}></div>

        <div className="w-full max-w-lg relative z-10 animate-fadeUp">
          <div className="bg-[#1A1208]/80 backdrop-blur-md rounded-2xl p-8 md:p-12 border border-[#C8932A]/30 shadow-[0_8px_40px_rgba(200,147,42,0.15)] text-center">

            {/* Success Icon */}
            <div className="flex justify-center mb-6">
              <div className="w-24 h-24 bg-gradient-to-br from-[#2D5A1B] to-[#1a3a10] rounded-full flex items-center justify-center animate-check animate-ring">
                <svg className="w-12 h-12 text-[#7aaa60]" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>

            {/* Heading */}
            <h1 className="text-[clamp(1.8rem,4vw,2.5rem)] font-bold mb-4 shimmer-text" style={{ fontFamily: "'Playfair Display', serif" }}>
              Thank You!
            </h1>

            <p className="text-[#c8a97a] text-lg mb-2">
              Your order has been successfully placed.
            </p>

            <p className="text-[#7aaa60] text-sm mb-8 flex items-center justify-center gap-2">
              <span className="inline-block w-2 h-2 bg-[#7aaa60] rounded-full animate-pulse"></span>
              Payment confirmed
            </p>

            {/* Divider */}
            <div className="h-[1px] bg-gradient-to-r from-transparent via-[#C8932A]/40 to-transparent mb-8"></div>

            {/* Info */}
            <div className="bg-white/5 border border-[#C8932A]/20 rounded-xl p-5 mb-8">
              <p className="text-[#c8a97a] text-sm leading-relaxed">
                🌿 Your Mahkota Dewa order is being prepared. You will receive a confirmation on WhatsApp shortly.
              </p>
            </div>

            {/* Redirect notice */}
            <p className="text-[#8a7060] text-sm mb-6">
              Redirecting to home in <span className="text-[#F0C060] font-bold">{countdown}s</span>...
            </p>

            {/* Button */}
            <a
              onClick={() => navigate('/')}
              className="inline-block cursor-pointer bg-transparent border-2 border-[#C8932A] text-[#F0C060] font-bold text-base px-10 py-3 rounded-full tracking-wide transition-all duration-300 hover:bg-[#C8932A] hover:text-[#1A1208] hover:shadow-[0_0_20px_rgba(200,147,42,0.4)]"
            >
              Go to Home
            </a>
          </div>

          {/* Trust badge */}
          <div className="mt-6 text-center">
            <p className="text-[#8a7060] text-xs tracking-wide">🔒 Your payment was processed securely</p>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#1A1208] text-[#8a7060] text-center p-6 border-t border-[#C8932A]/30">
        <div className="text-[#F0C060] text-lg mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>🌿 The Healing Canopy</div>
        <p className="text-xs">© 2025 The Healing Canopy. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default PaymentSuccess;