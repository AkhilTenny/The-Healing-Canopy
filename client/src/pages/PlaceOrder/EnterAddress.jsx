import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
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
import { handler } from 'tailwindcss-animate';
import { use } from 'react';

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
  const [paymentLoading,setPaymentLoading] = useState(false);
  const [error, setError] = useState(null);
  const [couponInfo, setCouponInfo] = useState(null);
  const [status,setStatus] = useState(false);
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
        if(response.order.coupon){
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

    checkValidation(name,value);

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    
  };

  const hasSpecialChars = (str) => /[^a-zA-Z0-9\s,\.]/.test(str);


  const checkValidation=(item,value)=>{
    console.log("item:",item,"value:",value);
    if(item != "phoneNo" && item != "email" && item != "state" ){
      if(hasSpecialChars(value)){
        setError("Invalid characters entered.");
        setStatus(false);

      }else{
        setError(false);
        setStatus(true);

      }
    }
    if(value.trim() == "" && item != "landmark"){
      setStatus(false);
    }
  }



  useEffect(()=>{
    if(formData === previousAddress){

      setAddressMethod("previous");
    }else{

      setAddressMethod("new");
    }
    // checkEmptyInput();

  },[formData,previousAddress]);



  const checkEmptyInput = ()=>{
    if(!formData.fullName || !formData.city || !formData.email || !formData.houseNo || !formData.pincode || !formData.pincode || !formData.state || !formData.roadName ){
      setStatus(false);
    }else{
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

      if(addressMethod == "new"){
        formData._id = null;
      }
      console.log("onsubmit formData:",formData);
      const response = await proceedToPay(orderId, formData);
      

      const res = await loadRazorpay();
      if (!res) {
        throw new Error('Razorpay SDK failed to load');
      }

      const options = {
        key: response.key,
        amount: response.amount,
        currency: 'INR',
        name: 'Orivano Foods',
        description: 'Online Order Payment',
        order_id: response.paymentId,
        prefill: {
          email: formData.email,
          contact: formData.phone
        },
        theme: {
          color: '#E53E3E'
        },
        handler: async function (razorpayResponse) {
          try {
            setPaymentLoading(true)
            const response = await paymentSuccess(razorpayResponse,orderId);
            navigate('/payment-success');
          }catch(err){
            setError(err.message);
          }finally{
            setPaymentLoading(false)
          }

        },
        modal: {
          ondismiss: function() {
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

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-10">
          <div className="text-center">
            <h1 className="text-3xl font-fredoka text-orivano-red">Getting order details, please wait...</h1>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if(paymentLoading){
    return(
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-10">
          <div className="text-center">
            <h1 className="text-3xl font-fredoka text-orivano-red">💳 Processing Payment...</h1>
            <h1 className="text-3xl font-fredoka text-orivano-red">Please wait and do not close this tab or press back button.</h1>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if(!order){
    return(
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-10">
          <div className="text-center">
            <h1 className="text-3xl font-fredoka text-orivano-red">{error}</h1>
            <p className="text-gray-600">Please try different order id.</p>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-10">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-fredoka text-orivano-red mb-8">Enter Delivery Address</h1>

          {/* Order Summary */}
          {order && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-8">
              <h2 className="text-2xl font-fredoka text-gray-900 mb-4">Order Summary</h2>
              <div className="space-y-4">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                    </div>
                    <p className="font-semibold">₹{item.sellingPrice * item.quantity}</p>
                  </div>
                ))}
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Items Total</span>
                    <span>₹{order.totalAmount}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span>₹{order.shippingCharges}</span>
                  </div>
                  {console.log("order:",order)}
                  {/* coupon applied */}
                  {order.coupon && (
                    <>
                      <div className="flex justify-between text-green-600">
                        <span>Coupon Applied</span>
                        <span>{couponInfo.couponName} ({couponInfo.discountPercentage}% off)</span>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between text-lg font-semibold mt-2">
                    <span>Total Amount</span>
                    <span className="text-green-700">₹{couponInfo ? order.totalAmount - (order.totalAmount * couponInfo.discountPercentage / 100) + order.shippingCharges : order.totalAmount + order.shippingCharges}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Address Selection */}
          {previousAddress && (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-8">
              <h2 className="text-2xl font-fredoka text-gray-900 mb-4">Select Address</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={() => handleAddressMethodChange('previous')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    addressMethod === 'previous'
                      ? 'border-orivano-red bg-red-50'
                      : 'border-gray-200 hover:border-orivano-red'
                  }`}
                >
                  <h3 className="font-semibold mb-2">Use Previous Address</h3>
                  <p className="text-sm text-gray-600">
                    {previousAddress.fullName}<br />
                    {previousAddress.houseNo}, {previousAddress.roadName}<br />
                    {previousAddress.city}, {previousAddress.state} - {previousAddress.pincode}
                  </p>
                </button>
                <button
                  onClick={() => handleAddressMethodChange('new')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    addressMethod === 'new'
                      ? 'border-orivano-red bg-red-50'
                      : 'border-gray-200 hover:border-orivano-red'
                  }`}
                >
                  <h3 className="font-semibold mb-2">Enter New Address</h3>
                  <p className="text-sm text-gray-600">
                    Fill in your new delivery address details
                  </p>
                </button>
              </div>
            </div>
          )}

          {/* Address Form */}
          <form onSubmit={handleSubmit} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                  Full Name *
                </label>
                <Input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  required
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address *
                </label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="pincode" className="block text-sm font-medium text-gray-700">
                  Pincode *
                </label>
                <Input
                  id="pincode"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleInputChange}
                  required
                  pattern="[0-9]{6}"
                  maxLength={6}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="state" className="block text-sm font-medium text-gray-700">
                  State *
                </label>
                <Select 
                value={formData.state}
                onValueChange={(value)=>{handleInputChange({target:{name:"state",value:value}})}}
                name='state' >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent>
                    {
                      indianStates.map((state,index)=>{
                        return(
                          <SelectItem key={index} value={state}>{state}</SelectItem>
                        )
                      })
                    }
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label htmlFor="city" className="block text-sm font-medium text-gray-700">
                  City *
                </label>
                <Input
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  required
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="houseNo" className="block text-sm font-medium text-gray-700">
                  House No. / Building Name *
                </label>
                <Input
                  id="houseNo"
                  name="houseNo"
                  value={formData.houseNo}
                  onChange={handleInputChange}
                  required
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="roadName" className="block text-sm font-medium text-gray-700">
                  Road Name / Area / Colony *
                </label>
                <Input
                  id="roadName"
                  name="roadName"
                  value={formData.roadName}
                  onChange={handleInputChange}
                  required
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="landmark" className="block text-sm font-medium text-gray-700">
                  Landmark (Optional)
                </label>
                <Input
                  id="landmark"
                  name="landmark"
                  value={formData.landmark}
                  onChange={handleInputChange}
                  className="w-full"
                />
              </div>
            </div>

            <div className="mt-8">
              {
                status?
                <Button
                  type="submit"
                  className="w-full py-3 px-4 bg-red-500 text-white font-bold rounded-md text-xl hover:bg-red-600 transition-colors"
                  disabled={loading || order.status != "Verified"}
                >
                  {order.status === "Verified" && "Proceed to Payment"}
                  {order.status === "Paid" && "Order Already Paid"}
                  
                </Button>
                :
                <Button 
                  type="submit"
                  className="w-full py-3 px-4 bg-gray-300 text-black font-bold rounded-md text-xl hover:bg-gray-200 cursor-not-allowed transition-colors"
                  disabled
                >
                  Proceed to Payment
                </Button>
              }


            </div>
            <div>
              {error && <p className="text-red-500 mt-4 py-3 px-4 font-semibold rounded-md w-full bg-yellow-300 text-center text-sm mb-2">&#9888; {error}</p>}

              
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default EnterAddress;
