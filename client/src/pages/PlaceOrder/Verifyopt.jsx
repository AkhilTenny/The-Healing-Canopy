import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { useAuthApi } from '@/actions/authApi'; 
import { Input } from "@/components/ui/input"
import 'react-phone-number-input/style.css'
import { useUserApi } from '@/actions/userApi';


//shadcn otp input filed
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"

import PhoneInput from 'react-phone-number-input'


import React, {  useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

function Verifyopt() {
  const {orderId} = useParams();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [rateLimit, setRateLimit] = useState(false);
  const [otpStatus, setOtpStatus] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");
  const [verifyButton,setVerifyButton]  = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const [isPending, setIsPending] = useState(false);
  const {checkOrder} = useUserApi();
  const {sentOtp,verifyOtp} = useAuthApi();
  const navigate = useNavigate();

  useEffect(()=>{
    checkOrderStatus();
    window.scrollTo(0,0);
  },[])

  useEffect(()=>{
     if (/^\d+$/.test(otp)){
      setVerifyButton(true);
     }else{
      setVerifyButton(false);
     }
  },[otp])

  useEffect(() => {
    let timer;
    if (resendCountdown > 0) {
      timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCountdown]);

const checkOrderStatus = async()=>{
  try{
    const response = await checkOrder(orderId);
    console.log(response.orderId)
  }catch(err){
    return navigate("/")
  }
}
const requestOTP = async (e) => {
   try{
    setIsPending(true)
    const response = await sentOtp(phoneNumber);
    setError('')
    setSuccess('')
    
    if(response.success == false){
      setError(response.message)
      setOtp("")
      return setRateLimit(true)
    }
    setSuccess("OTP have sucessfully sent");
    setOtpStatus(true); 
    setResendCountdown(60);  
    setIsPending(false)
   
    
   }catch(err){
      setError(err.message)
      setOtp("")
      setIsPending(false)
    
   }finally{
    setIsPending(false)
   }

  };


  const verifyOTP = async (e) => {

    setError("")
    setSuccess("")
    setIsPending(true)
  
    try{

      await verifyOtp(otp,phoneNumber,orderId);
      setSuccess("OTP entered is correct")
      navigate(`/enter-address/${orderId}/${phoneNumber}`)
      
    }catch(err){
      setError(err.message)
      
    }finally{
      setIsPending(false)
    }
  

   
  };


  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow bg-background py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
            <h1 className="text-3xl font-fredoka text-orivano-red mb-6 text-center">
              Verify Your Number
            </h1>
            
            <p className="text-gray-600 text-center mb-8">
              Enter your Whatsapp phone number to receive a verification code
            </p>

            <div id="recaptcha-container" className="mb-4" />

            {!otpStatus ? (
              <div>
                <div className="space-y-2">
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                    Phone Number
                  </label>
                  <div className="relative">
                    <PhoneInput
                      className='w-full'
                      
                      defaultCountry="IN"
                      value={phoneNumber}
                      onChange={(newValue) => setPhoneNumber(newValue)}
                      placeholder="Enter your phone number"
                      
                    />
                  </div>
                </div>

                <button
                  onClick={requestOTP}
                  disabled={!phoneNumber || phoneNumber.length !== 13 || isPending || rateLimit}
                  className="w-full py-3 px-4 mt-4 bg-red-500 text-white rounded-md font-semibold hover:bg-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isPending ? "Sending..." : "Send OTP"}
                </button>
              </div>
            ) : (
              <div className="text-center flex flex-col items-center">
                <p className="text-gray-600">An OTP has been sent to {phoneNumber} in Whatsapp</p>
                
                {/* <Input
                  type="tel"
                  id="otp"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter OTP"
                  className="block w-full mt-4 pl-4 py-3 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  required
                  maxLength={6}
                /> */}
                <div className='mt-4'>
                  <InputOTP 
                    maxLength={6}
                    value={otp}
                    onChange={(newValue)=>{setOtp(newValue)}}
                  >
                    <InputOTPGroup>
                      <InputOTPSlot index={0}  inputMode="numeric" pattern="[0-9]*" />
                      <InputOTPSlot index={1}  inputMode="numeric" pattern="[0-9]*" />
                    
                      <InputOTPSlot index={2}  inputMode="numeric" pattern="[0-9]*" />
                      <InputOTPSlot index={3}  inputMode="numeric" pattern="[0-9]*" />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                
                <div>
                  <button
                    onClick={verifyOTP}
                    disabled={!otp || otp.length !== 4 || isPending || rateLimit || !verifyButton}
                    className="w-full py-3 px-4 mt-4 bg-red-500 text-white rounded-md font-semibold hover:bg-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isPending ? "Verifying..." : "Verify OTP"}
                  </button>
                </div>
                {resendCountdown > 0 ? (
                  <p className="text-sm text-gray-500 mt-2">
                    Resend OTP in {resendCountdown} seconds
                  </p>
                ) : (
                  <button
                    onClick={requestOTP}
                    className="text-sm text-red-500 mt-2 hover:text-red-600"
                  >
                    Resend OTP
                  </button>
                )}
              </div>
            )}

            <div className='mt-4 text-center w-full'>
              {error && <p className='text-red-600'>{error}</p>}
              {success && <p className='text-green-600'>{success}</p>}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default Verifyopt;
