import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, ShoppingBag, Tag } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useKartContext } from "../context/KartContext";
import { useUserApi } from "../actions/userApi";
import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from '@/hooks/use-toast';
import APP_CONSTANTS from '@/contants'

const Cart = () => {
  const { kart, totalPrice, totalQuantity, removeFromKart, updateQuantity, clearKart, itemsPrice,  } = useKartContext();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState({
    couponName:null,
    discountPercentage:0
  });
  const {createOrder,validateCoupon,checkInStock} = useUserApi();
  const navigate = useNavigate();
  const {toast} = useToast();
  // Calculate discounted total
  const calculateDiscountedTotal = () => {
    console.log("total Price :",totalPrice);
    if (!appliedCoupon) return totalPrice;
    const discount = (itemsPrice * appliedCoupon.discountPercentage) / 100;
    return totalPrice - discount;
  };

  const handleApplyCoupon = async () => {
    try {
      if (!couponCode.trim()) {
        toast({
          title: "Error",
          description: "Please enter a coupon code",
          variant: "destructive",
        });
        return;
      }
      setIsLoading(true);

      const response = await validateCoupon(couponCode);
      setAppliedCoupon(response);

      toast({
        title: "Success",
        description: "Coupon applied successfully!",
        variant: "success",
      })
      setCouponCode('');
      

      
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || 'Failed to validate coupon',
        variant: "destructive",
      });
      setAppliedCoupon(({
        couponName:null,
        discountPercentage:0
      }));


    }finally{
      setIsLoading(false);
    }
  };



  
  const handleRemoveCoupon = () => {
    setAppliedCoupon(({
      couponName:null,
      discountPercentage:0
    }));
    setCouponCode('');
    toast({
      title: "Success",
      description: "Coupon removed",
      variant: "success",
    });
  };
      //check if the products are in stock
    async function checkInStockOfProducts(){
      try{
        const res = await checkInStock(kart);
        const outOfStockProductsIds = res.outOfStock;
        if(res.success == false){
          outOfStockProductsIds.forEach(element =>
            removeFromKart(element)
          )
              toast({
                title: "Error",
                description: "Some products in your Cart went Out of stock, we have removed those products from you Cart",
                variant: "destructive",
              });
        }
        
      }catch(err){
        console.log(err);
      }
    }

    useEffect(()=>{
      checkInStockOfProducts();
      window.scrollTo(0,0);
      const now = new Date();
      console.log(now)

    },[])


  if (kart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-10">
          <div className="text-center space-y-6">
            <ShoppingBag className="w-20 h-20 mx-auto text-gray-400" />
            <h1 className="text-3xl font-fredoka text-orivano-red">Your Cart is Empty</h1>
            <p className="text-gray-600">Looks like you haven't added any items to your cart yet.</p>
            <Link to="/" className="inline-block snack-btn">
              Start Shopping
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }


  const handleCheckout = async() => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await createOrder(kart,appliedCoupon);
      const orderId = response.orderId;
      navigate(`/verify-otp/${orderId}`);
    } catch (error) {
      setError(error.message)
    }finally{
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow bg-background py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-fredoka text-orivano-red mb-8">Your Cart</h1>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {kart.map((item) => (
                <div key={item.productId} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-6">
                    {/* Product Image */}
                    <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-50">
                      <img
                        src={`/api/${item.images[0]}`}
                        alt={item.name}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-grow">
                      <h3 className="text-xl font-semibold text-gray-900">{item.name}</h3>
                      <p className="text-green-700 font-bold mt-1">₹{item.sellingPrice}</p>
                      
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-4 mt-4">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="p-1 rounded-md bg-gray-100 hover:bg-gray-200 transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-lg font-semibold w-8 text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="p-1 rounded-md bg-gray-100 hover:bg-gray-200 transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => removeFromKart(item.productId)}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 sticky top-24">
                <h2 className="text-2xl font-fredoka text-gray-900 mb-6">Order Summary</h2>
                
                <div className="space-y-4">
                  <div className="flex justify-between text-gray-600">
                    <span>Items ({totalQuantity})</span>
                    <span>₹{itemsPrice}</span>
                  </div>
                  
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span>{itemsPrice > APP_CONSTANTS.FREE_DELIVERY_MINIMUM ? "Free" : "₹"+APP_CONSTANTS.DELIVERY_CHARGE}</span>
                  </div>

                  {/* Coupon Section */}
                  <div className="border-t border-gray-200 pt-4">
                    <div className="space-y-3">
                      {appliedCoupon.couponName === null ? (
                        <div className="flex gap-2">
                          <div className="flex-1">
                            <Input
                              placeholder="Enter coupon code"
                              value={couponCode}
                              onChange={(e) => setCouponCode(e.target.value)}
                              className="w-full"
                            />
                          </div>
                          <Button 
                            onClick={handleApplyCoupon}
                            className="bg-orivano-red hover:bg-orivano-red/90"
                          >
                            Apply
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between bg-green-50 p-3 rounded-md">
                          <div className="flex items-center gap-2">
                            <Tag className="w-4 h-4 text-green-600" />
                            <span className="text-green-700">
                              {appliedCoupon.couponName} ({appliedCoupon.discountPercentage}% off)
                            </span>
                          </div>
                          <button
                            onClick={handleRemoveCoupon}
                            className="text-green-600 hover:text-green-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Discount Display */}
                  {appliedCoupon.couponName !== null && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-₹{((itemsPrice * appliedCoupon.discountPercentage) / 100).toFixed(2)}</span>
                    </div>
                  )}
                  
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between text-lg font-semibold">
                      <span>Total</span>
                      <span className="text-green-700">₹{calculateDiscountedTotal().toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <button 
                    className="w-full py-3 px-4 bg-red-500 text-white rounded-md font-semibold hover:bg-red-600 transition-colors"
                    onClick={handleCheckout}
                    disabled={isLoading}
                  >
                    {isLoading ? "Processing..." : "Proceed to Checkout"}
                  </button>
                  <button
                    onClick={clearKart}
                    className="w-full py-3 px-4 border-2 border-red-500 text-red-500 rounded-md font-semibold hover:bg-red-50 transition-colors"
                  >
                    Clear Cart
                  </button>
                  {error && <p className="text-red-500  py-3 px-4 font-semibold rounded-md w-full bg-yellow-300 text-center text-sm mb-2">&#9888; {error}</p>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Cart; 