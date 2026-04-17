import { useAuthApi } from '@/actions/authApi';
import 'react-phone-number-input/style.css'
import { useUserApi } from '@/actions/userApi';

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"

import PhoneInput from 'react-phone-number-input'

import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function Verifyopt() {
  const { orderId } = useParams();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [rateLimit, setRateLimit] = useState(false);
  const [otpStatus, setOtpStatus] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");
  const [verifyButton, setVerifyButton] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [isPending, setIsPending] = useState(false);
  const { checkOrder } = useUserApi();
  const { sentOtp, verifyOtp } = useAuthApi();
  const navigate = useNavigate();

  useEffect(() => {
    checkOrderStatus();
    window.scrollTo(0, 0);
  }, [])

  useEffect(() => {
    if (/^\d+$/.test(otp)) {
      setVerifyButton(true);
    } else {
      setVerifyButton(false);
    }
  }, [otp])

  useEffect(() => {
    let timer;
    if (resendCountdown > 0) {
      timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCountdown]);

  const checkOrderStatus = async () => {
    try {
      const response = await checkOrder(orderId);
    } catch (err) {
      return navigate("/")
    }
  }

  const requestOTP = async (e) => {
    try {
      setIsPending(true)
      const response = await sentOtp(phoneNumber);
      setError('')
      setSuccess('')

      if (response.success == false) {
        setError(response.message)
        setOtp("")
        return setRateLimit(true)
      }
      setSuccess("OTP has been successfully sent");
      setOtpStatus(true);
      setResendCountdown(60);
      setIsPending(false)

    } catch (err) {
      setError(err.message)
      setOtp("")
      setIsPending(false)

    } finally {
      setIsPending(false)
    }
  };

  const verifyOTP = async (e) => {
    setError("")
    setSuccess("")
    setIsPending(true)

    try {
      await verifyOtp(otp, phoneNumber, orderId);
      setSuccess("OTP entered is correct")
      navigate(`/enter-address/${orderId}/${phoneNumber}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setIsPending(false)
    }
  };

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden" style={{ fontFamily: "'Lato', sans-serif" }}>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Lato:wght@300;400;700&display=swap');
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .animate-fadeUp { animation: fadeUp 0.8s ease both; }
          .verify-phone-input .PhoneInputInput {
            background: transparent !important;
            border: none !important;
            color: #F0C060 !important;
            font-size: 1.1rem;
            outline: none !important;
          }
          .verify-phone-input .PhoneInputCountrySelect {
            background: #1A1208 !important;
            color: #F0C060 !important;
          }
          .verify-phone-input .PhoneInputCountryIcon {
            border: none !important;
            box-shadow: none !important;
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

        <div className="w-full max-w-md relative z-10 animate-fadeUp">
          <div className="bg-[#1A1208]/80 backdrop-blur-md rounded-2xl p-8 md:p-10 border border-[#C8932A]/30 shadow-[0_8px_40px_rgba(200,147,42,0.15)]">

            {/* Icon */}
            <div className="flex justify-center mb-5">
              <div className="w-16 h-16 bg-gradient-to-br from-[#C8932A] to-[#a06d10] rounded-full flex items-center justify-center text-3xl shadow-[0_4px_20px_rgba(200,147,42,0.4)]">
                📱
              </div>
            </div>

            <h1 className="text-[clamp(1.8rem,4vw,2.4rem)] font-bold text-[#F0C060] mb-3 text-center" style={{ fontFamily: "'Playfair Display', serif" }}>
              Verify Your Number
            </h1>

            <p className="text-[#c8a97a] text-center mb-8 text-[0.95rem]">
              Enter your WhatsApp phone number to receive a verification code
            </p>

            {!otpStatus ? (
              <div>
                <div className="space-y-2">
                  <label htmlFor="phone" className="block text-sm font-medium text-[#c8a97a] uppercase tracking-[1.5px]">
                    Phone Number
                  </label>
                  <div className="relative verify-phone-input bg-white/5 border border-[#C8932A]/40 rounded-xl px-4 py-3 transition-all duration-300 focus-within:border-[#F0C060] focus-within:shadow-[0_0_15px_rgba(200,147,42,0.2)]">
                    <PhoneInput
                      className='w-full'
                      defaultCountry="IN"
                      maxLength={11}
                      value={phoneNumber}
                      onChange={(newValue) => setPhoneNumber(newValue)}
                      placeholder="Enter your phone number"
                    />
                  </div>
                </div>

                <button
                  onClick={requestOTP}
                  disabled={!phoneNumber || phoneNumber.length !== 13 || isPending || rateLimit}
                  className="w-full py-3.5 px-4 mt-6 bg-transparent border-2 border-[#C8932A] text-[#F0C060] rounded-full font-bold text-lg tracking-wide transition-all duration-300 hover:bg-[#C8932A] hover:text-[#1A1208] hover:shadow-[0_0_20px_rgba(200,147,42,0.4)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-[#F0C060]"
                >
                  {isPending ? "Sending..." : "Send OTP"}
                </button>
              </div>
            ) : (
              <div className="text-center flex flex-col items-center">
                <p className="text-[#c8a97a] text-sm">An OTP has been sent to <span className="text-[#F0C060] font-semibold">{phoneNumber}</span> on WhatsApp</p>

                <div className='mt-6'>
                  <InputOTP
                    maxLength={4}
                    inputMode="numeric"
                    value={otp}
                    onChange={(newValue) => { setOtp(newValue) }}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0} inputMode="numeric" pattern="[0-9]*" className="!bg-white/5 !border-[#C8932A]/40 !text-[#F0C060] !text-xl !w-12 !h-14 !rounded-lg" />
                      <InputOTPSlot index={1} inputMode="numeric" pattern="[0-9]*" className="!bg-white/5 !border-[#C8932A]/40 !text-[#F0C060] !text-xl !w-12 !h-14 !rounded-lg" />
                      <InputOTPSlot index={2} inputMode="numeric" pattern="[0-9]*" className="!bg-white/5 !border-[#C8932A]/40 !text-[#F0C060] !text-xl !w-12 !h-14 !rounded-lg" />
                      <InputOTPSlot index={3} inputMode="numeric" pattern="[0-9]*" className="!bg-white/5 !border-[#C8932A]/40 !text-[#F0C060] !text-xl !w-12 !h-14 !rounded-lg" />
                    </InputOTPGroup>
                  </InputOTP>
                </div>

                <div className="w-full">
                  <button
                    onClick={verifyOTP}
                    disabled={!otp || otp.length !== 4 || isPending || rateLimit || !verifyButton}
                    className="w-full py-3.5 px-4 mt-6 bg-gradient-to-r from-[#C8932A] to-[#a06d10] text-[#1A1208] rounded-full font-bold text-lg tracking-wide transition-all duration-300 hover:shadow-[0_0_25px_rgba(200,147,42,0.5)] disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {isPending ? "Verifying..." : "Verify OTP"}
                  </button>
                </div>

                {resendCountdown > 0 ? (
                  <p className="text-sm text-[#8a7060] mt-4">
                    Resend OTP in <span className="text-[#F0C060] font-semibold">{resendCountdown}s</span>
                  </p>
                ) : (
                  <button
                    onClick={requestOTP}
                    className="text-sm text-[#C8932A] mt-4 hover:text-[#F0C060] transition-colors underline underline-offset-2"
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            )}

            <div className='mt-5 text-center w-full'>
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
                  <p className='text-red-400 text-sm'>{error}</p>
                </div>
              )}
              {success && (
                <div className="bg-[#2D5A1B]/20 border border-[#2D5A1B]/40 rounded-xl px-4 py-3">
                  <p className='text-[#7aaa60] text-sm'>{success}</p>
                </div>
              )}
            </div>
          </div>

          {/* Trust badge */}
          <div className="mt-6 text-center">
            <p className="text-[#8a7060] text-xs tracking-wide">🔒 Your information is secure and encrypted</p>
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

export default Verifyopt;
