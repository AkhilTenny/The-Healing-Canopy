import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUserApi } from '@/actions/userApi';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// Load Razorpay script
const loadRazorpay = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

function EnterAddress() {
  const { orderId, phone } = useParams();
  const navigate = useNavigate();
  const { checkOrder, proceedToPay, paymentSuccess, getAddress, validateCoupon } = useUserApi();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState(null);
  const [couponInfo, setCouponInfo] = useState(null);
  const [status, setStatus] = useState(false);
  const [previousAddress, setPreviousAddress] = useState(null);
  const [addressMethod, setAddressMethod] = useState('new');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    pincode: '',
    state: '',
    city: '',
    houseNo: '',
    roadName: '',
    landmark: ''
  });

  const indianStates = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
    "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
    "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab",
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
    "Uttar Pradesh", "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands",
    "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
    "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
  ];

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        const response = await checkOrder(orderId);
        setOrder(response.order);
        if (response.order.coupon) {
          const couponInfo = await validateCoupon(response.order.coupon);
          setCouponInfo(couponInfo);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    const fetchAddress = async () => {
      try {
        const response = await getAddress(phone);
        if (response.address) {
          setPreviousAddress(response.address);
          setAddressMethod('previous');
          setFormData(response.address);
          setStatus(true);
        }
      } catch (err) {
        console.log(err.message);
      }
    }

    fetchOrderDetails();
    fetchAddress();
  }, [orderId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    checkValidation(name, value);
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const hasSpecialChars = (str) => /[^a-zA-Z0-9\s,\.]/.test(str);

  const checkValidation = (item, value) => {
    if (item != "phoneNo" && item != "email" && item != "state") {
      if (hasSpecialChars(value)) {
        setError("Invalid characters entered.");
        setStatus(false);
      } else {
        setError(false);
        setStatus(true);
      }
    }
    if (value.trim() == "" && item != "landmark") {
      setStatus(false);
    }
  }

  useEffect(() => {
    if (formData === previousAddress) {
      setAddressMethod("previous");
    } else {
      setAddressMethod("new");
    }
  }, [formData, previousAddress]);

  const checkEmptyInput = () => {
    if (!formData.fullName || !formData.city || !formData.email || !formData.houseNo || !formData.pincode || !formData.state || !formData.roadName) {
      setStatus(false);
    } else {
      setStatus(true);
    }
  }

  const handleAddressMethodChange = (method) => {
    setAddressMethod(method);
    if (method === 'previous' && previousAddress) {
      setFormData(previousAddress);
      setStatus(true)
      setError(false)
    } else {
      setFormData({
        fullName: '',
        email: '',
        pincode: '',
        state: '',
        city: '',
        houseNo: '',
        roadName: '',
        landmark: ''
      });
      setStatus(false);
      setError(false)
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setPaymentLoading(true)

      if (addressMethod == "new") {
        formData._id = null;
      }
      const response = await proceedToPay(orderId, formData);

      const res = await loadRazorpay();
      if (!res) {
        throw new Error('Razorpay SDK failed to load');
      }

      const options = {
        key: response.key,
        amount: response.amount,
        currency: 'INR',
        name: 'The Healing Canopy',
        description: 'Online Order Payment',
        order_id: response.paymentId,
        prefill: {
          email: formData.email,
          contact: formData.phone
        },
        theme: {
          color: '#C8932A'
        },
        handler: async function (razorpayResponse) {
          try {
            setPaymentLoading(true)
            const response = await paymentSuccess(razorpayResponse, orderId);
            navigate('/payment-success');
          } catch (err) {
            setError(err.message);
          } finally {
            setPaymentLoading(false)
          }
        },
        modal: {
          ondismiss: function () {
            console.log('Payment modal closed');
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      setError(error.message);
    } finally {
      setPaymentLoading(false)
    }
  };

  // Shared styles
  const inputClasses = "!bg-white/5 !border-[#C8932A]/30 !text-[#F0C060] !rounded-xl !py-3 placeholder:!text-[#8a7060] focus:!border-[#F0C060] focus:!shadow-[0_0_12px_rgba(200,147,42,0.15)] !transition-all !duration-300";
  const labelClasses = "block text-xs font-medium text-[#c8a97a] uppercase tracking-[1.5px] mb-1.5";

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col" style={{ fontFamily: "'Lato', sans-serif" }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Lato:wght@300;400;700&display=swap');`}</style>
        <nav className="fixed top-0 w-full z-50 bg-[#1A1208]/95 backdrop-blur-md py-3.5 px-5 md:px-10 flex justify-between items-center border-b border-[#C8932A]">
          <a href="/" className="text-[#F0C060] text-xl md:text-2xl font-bold tracking-wide no-underline" style={{ fontFamily: "'Playfair Display', serif" }}>The Healing Canopy</a>
        </nav>
        <main className="flex-grow flex items-center justify-center" style={{ background: "linear-gradient(160deg, #0e0a03 0%, #1e1004 40%, #2a1a06 100%)" }}>
          <div className="text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-[#C8932A] to-[#a06d10] rounded-full flex items-center justify-center text-3xl mx-auto mb-5 shadow-[0_4px_20px_rgba(200,147,42,0.4)] animate-pulse">📦</div>
            <h1 className="text-2xl text-[#F0C060]" style={{ fontFamily: "'Playfair Display', serif" }}>Getting order details...</h1>
            <p className="text-[#8a7060] mt-2">Please wait while we fetch your order</p>
          </div>
        </main>
      </div>
    );
  }

  // Payment loading state
  if (paymentLoading) {
    return (
      <div className="min-h-screen flex flex-col" style={{ fontFamily: "'Lato', sans-serif" }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Lato:wght@300;400;700&display=swap');`}</style>
        <nav className="fixed top-0 w-full z-50 bg-[#1A1208]/95 backdrop-blur-md py-3.5 px-5 md:px-10 flex justify-between items-center border-b border-[#C8932A]">
          <a href="/" className="text-[#F0C060] text-xl md:text-2xl font-bold tracking-wide no-underline" style={{ fontFamily: "'Playfair Display', serif" }}>The Healing Canopy</a>
        </nav>
        <main className="flex-grow flex items-center justify-center" style={{ background: "linear-gradient(160deg, #0e0a03 0%, #1e1004 40%, #2a1a06 100%)" }}>
          <div className="text-center px-5">
            <div className="w-16 h-16 bg-gradient-to-br from-[#C8932A] to-[#a06d10] rounded-full flex items-center justify-center text-3xl mx-auto mb-5 shadow-[0_4px_20px_rgba(200,147,42,0.4)] animate-pulse">💳</div>
            <h1 className="text-2xl text-[#F0C060] mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>Processing Payment...</h1>
            <p className="text-[#c8a97a]">Please wait and do not close this tab or press the back button.</p>
          </div>
        </main>
      </div>
    );
  }

  // No order found
  if (!order) {
    return (
      <div className="min-h-screen flex flex-col" style={{ fontFamily: "'Lato', sans-serif" }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Lato:wght@300;400;700&display=swap');`}</style>
        <nav className="fixed top-0 w-full z-50 bg-[#1A1208]/95 backdrop-blur-md py-3.5 px-5 md:px-10 flex justify-between items-center border-b border-[#C8932A]">
          <a href="/" className="text-[#F0C060] text-xl md:text-2xl font-bold tracking-wide no-underline" style={{ fontFamily: "'Playfair Display', serif" }}>The Healing Canopy</a>
        </nav>
        <main className="flex-grow flex items-center justify-center" style={{ background: "linear-gradient(160deg, #0e0a03 0%, #1e1004 40%, #2a1a06 100%)" }}>
          <div className="text-center px-5">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center text-3xl mx-auto mb-5">⚠️</div>
            <h1 className="text-2xl text-[#F0C060] mb-3" style={{ fontFamily: "'Playfair Display', serif" }}>{error}</h1>
            <p className="text-[#8a7060]">Please try a different order ID.</p>
          </div>
        </main>
      </div>
    );
  }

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
      <main className="flex-grow pt-24 pb-16 px-4 md:px-8"
        style={{ background: "radial-gradient(ellipse at 60% 30%, rgba(200, 147, 42, 0.10) 0%, transparent 60%), radial-gradient(ellipse at 20% 80%, rgba(45, 90, 27, 0.12) 0%, transparent 50%), linear-gradient(160deg, #0e0a03 0%, #1e1004 40%, #2a1a06 100%)" }}>

        <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, rgba(200, 147, 42, 0.03) 1px, transparent 1px)", backgroundSize: "40px 40px" }}></div>

        <div className="max-w-4xl mx-auto relative z-10 animate-fadeUp">
          <h1 className="text-[clamp(2rem,5vw,3rem)] font-bold text-[#F0C060] mb-8" style={{ fontFamily: "'Playfair Display', serif" }}>
            Enter Delivery Address
          </h1>

          {/* Order Summary */}
          {order && (
            <div className="bg-[#1A1208]/80 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-[#C8932A]/30 shadow-[0_4px_30px_rgba(200,147,42,0.1)] mb-8">
              <h2 className="text-xl font-bold text-[#F0C060] mb-5" style={{ fontFamily: "'Playfair Display', serif" }}>Order Summary</h2>
              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-[#d4b896]">{item.name || item}</h3>
                      <p className="text-sm text-[#8a7060]">Quantity: {item.quantity || order.quantity}</p>
                    </div>
                    <p className="font-semibold text-[#F0C060]">₹{item.sellingPrice ? item.sellingPrice * item.quantity : order.totalAmount}</p>
                  </div>
                ))}
                <div className="border-t border-[#C8932A]/20 pt-4 space-y-2">
                  <div className="flex justify-between text-[#c8a97a]">
                    <span>Items Total</span>
                    <span>₹{order.totalAmount}</span>
                  </div>
                  <div className="flex justify-between text-[#c8a97a]">
                    <span>Shipping</span>
                    <span>₹{order.shippingCharges || 0}</span>
                  </div>
                  {order.coupon && couponInfo && (
                    <div className="flex justify-between text-[#7aaa60]">
                      <span>Coupon Applied</span>
                      <span>{couponInfo.couponName} ({couponInfo.discountPercentage}% off)</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-bold mt-2 pt-2 border-t border-[#C8932A]/20">
                    <span className="text-[#d4b896]">Total Amount</span>
                    <span className="text-[#F0C060]">₹{couponInfo ? order.totalAmount - (order.totalAmount * couponInfo.discountPercentage / 100) + (order.shippingCharges || 0) : order.totalAmount + (order.shippingCharges || 0)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Address Selection */}
          {previousAddress && (
            <div className="bg-[#1A1208]/80 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-[#C8932A]/30 shadow-[0_4px_30px_rgba(200,147,42,0.1)] mb-8">
              <h2 className="text-xl font-bold text-[#F0C060] mb-5" style={{ fontFamily: "'Playfair Display', serif" }}>Select Address</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => handleAddressMethodChange('previous')}
                  className={`p-5 rounded-xl border-2 transition-all duration-300 text-left ${addressMethod === 'previous'
                    ? 'border-[#C8932A] bg-[#C8932A]/10 shadow-[0_0_15px_rgba(200,147,42,0.15)]'
                    : 'border-[#C8932A]/20 hover:border-[#C8932A]/50 bg-white/5'
                    }`}
                >
                  <h3 className="font-semibold mb-2 text-[#F0C060]">Use Previous Address</h3>
                  <p className="text-sm text-[#c8a97a]">
                    {previousAddress.fullName}<br />
                    {previousAddress.houseNo}, {previousAddress.roadName}<br />
                    {previousAddress.city}, {previousAddress.state} - {previousAddress.pincode}
                  </p>
                </button>
                <button
                  onClick={() => handleAddressMethodChange('new')}
                  className={`p-5 rounded-xl border-2 transition-all duration-300 text-left ${addressMethod === 'new'
                    ? 'border-[#C8932A] bg-[#C8932A]/10 shadow-[0_0_15px_rgba(200,147,42,0.15)]'
                    : 'border-[#C8932A]/20 hover:border-[#C8932A]/50 bg-white/5'
                    }`}
                >
                  <h3 className="font-semibold mb-2 text-[#F0C060]">Enter New Address</h3>
                  <p className="text-sm text-[#c8a97a]">
                    Fill in your new delivery address details
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* Address Form */}
          <form onSubmit={handleSubmit} className="bg-[#1A1208]/80 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-[#C8932A]/30 shadow-[0_4px_30px_rgba(200,147,42,0.1)]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label htmlFor="fullName" className={labelClasses}>Full Name *</label>
                <Input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  required
                  className={inputClasses}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="email" className={labelClasses}>Email Address *</label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className={inputClasses}
                  placeholder="Enter your email"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="pincode" className={labelClasses}>Pincode *</label>
                <Input
                  id="pincode"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleInputChange}
                  required
                  pattern="[0-9]{6}"
                  maxLength={6}
                  className={inputClasses}
                  placeholder="6-digit pincode"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="state" className={labelClasses}>State *</label>
                <Select
                  value={formData.state}
                  onValueChange={(value) => { handleInputChange({ target: { name: "state", value: value } }) }}
                  name='state'>
                  <SelectTrigger className="w-full !bg-white/5 !border-[#C8932A]/30 !text-[#F0C060] !rounded-xl !py-3 focus:!border-[#F0C060]">
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent className="!bg-[#1A1208] !border-[#C8932A]/30">
                    {indianStates.map((state, index) => (
                      <SelectItem key={index} value={state} className="!text-[#c8a97a] hover:!bg-[#C8932A]/20 hover:!text-[#F0C060] focus:!bg-[#C8932A]/20 focus:!text-[#F0C060]">{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label htmlFor="city" className={labelClasses}>City *</label>
                <Input
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  required
                  className={inputClasses}
                  placeholder="Enter your city"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="houseNo" className={labelClasses}>House No. / Building *</label>
                <Input
                  id="houseNo"
                  name="houseNo"
                  value={formData.houseNo}
                  onChange={handleInputChange}
                  required
                  className={inputClasses}
                  placeholder="House/Flat/Building"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="roadName" className={labelClasses}>Road / Area / Colony *</label>
                <Input
                  id="roadName"
                  name="roadName"
                  value={formData.roadName}
                  onChange={handleInputChange}
                  required
                  className={inputClasses}
                  placeholder="Road name, area, colony"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="landmark" className={labelClasses}>Landmark (Optional)</label>
                <Input
                  id="landmark"
                  name="landmark"
                  value={formData.landmark}
                  onChange={handleInputChange}
                  className={inputClasses}
                  placeholder="Nearby landmark"
                />
              </div>
            </div>

            <div className="mt-8">
              {status ? (
                <button
                  type="submit"
                  disabled={loading || order.status != "Verified"}
                  className="w-full py-3.5 px-4 bg-gradient-to-r from-[#C8932A] to-[#a06d10] text-[#1A1208] rounded-full font-bold text-lg tracking-wide transition-all duration-300 hover:shadow-[0_0_25px_rgba(200,147,42,0.5)] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {order.status === "Verified" && "Proceed to Payment"}
                  {order.status === "Paid" && "Order Already Paid"}
                </button>
              ) : (
                <button
                  type="submit"
                  className="w-full py-3.5 px-4 bg-[#C8932A]/20 text-[#8a7060] rounded-full font-bold text-lg cursor-not-allowed border border-[#C8932A]/20"
                  disabled
                >
                  Proceed to Payment
                </button>
              )}
            </div>

            {error && (
              <div className="mt-5 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-center">
                <p className="text-red-400 text-sm font-semibold">⚠ {error}</p>
              </div>
            )}
          </form>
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

export default EnterAddress;
