import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAdminApi } from '../../actions/adminApi';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Package,Handshake } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { useShipflick } from '../../actions/shipflick';
import { useToast } from "@/hooks/use-toast"

function CreateConsignment() {
  const { orderId } = useParams();
  const { getOrdersByStatus } = useAdminApi();
  const { createConsignment,updateOrder } = useShipflick();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState(null);
  const { toast } = useToast()
  const navigate = useNavigate();

  // Shipping details state
  const [shippingDetails, setShippingDetails] = useState({
    originPincode: '',
    destinationPincode: '',
    weight: '',
    price: '',
    length: '',
    height: '',
    width: ''
  });


  const handleCreateConsignment = async () => {
    const hasEmptyField = Object.values(shippingDetails).some(value => value === '');
    if(hasEmptyField){
      toast({
        title: "Error",
        description: "Please fill all the fields",
      })
      return;
    }else{
      try{
        setWaiting(true);
        const response = await createConsignment(shippingDetails);
        console.log("response",response)
        const itemToUpdate = {
          consignmentId: response["@id"]
        }
        await updateOrder(itemToUpdate,orderId);
        toast({
          title: "Consignment created",
          description: `${response["@id"]} is your consignment id`,
        })
        setTimeout(() => {
          navigate(`/admin/manage-orders/select-carrier/${orderId}`);
          setWaiting(false);
        }, 2000);
      }catch(err){
        setError(err.message);
        setWaiting(false);
      }
    }
    
  }

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const orders = await getOrdersByStatus('Confirmed');
      const foundOrder = orders.find(order => order.orderId === orderId);
      if (foundOrder) {
        setOrder(foundOrder);
        // Pre-fill destination pincode from order
        setShippingDetails(prev => ({
          ...prev,
          destinationPincode: foundOrder.pincode.toString(),
          price: foundOrder.totalAmount.toString()
        }));
      } else {
        setError('Order not found');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setShippingDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="text-center">
          <div className="text-2xl font-fredoka text-orivano-red">Loading order details...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="text-center">
          <div className="text-2xl font-fredoka text-red-500">Error: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header Section */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Handshake className="w-8 h-8 text-orivano-red" />
              <h1 className="text-3xl font-fredoka text-gray-900">Create Consignment</h1>
            </div>
            <div className="text-sm text-gray-500">
              Order ID: #{orderId}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Order Details Section */}
        <div className="mb-8 bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <Package className="w-8 h-8 text-orivano-red" />

            <h2 className="text-2xl font-fredoka text-gray-800">Order Details</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">Customer Information</h3>
              <p>Name: {order.name}</p>
              <p>Email: {order.email}</p>
              <p>Phone: {order.phone}</p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">Delivery Address</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p>{order.addressId?.houseNo}, {order.addressId?.roadName}</p>
                <p>{order.addressId?.landmark}</p>
                <p>{order.addressId?.city}, {order.addressId?.state}</p>
                <p>Pincode: {order.pincode}</p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Order Items</h3>
              <div className="space-y-2">
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between">
                    <span>{item.name} x {item.quantity}</span>
                    <span>₹{item.sellingPrice * item.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 pt-2 border-t">
                <div className="flex justify-between font-semibold">
                  <span>Total Amount</span>
                  <span>₹{order.totalAmount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Shipping Details Form */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-2xl font-fredoka text-gray-800 mb-6">Shipping Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label htmlFor="originPincode">Origin Pincode</Label>
                <Input
                  id="originPincode"
                  name="originPincode"
                  value={shippingDetails.originPincode}
                  onChange={handleInputChange}
                  placeholder="Enter origin pincode"
                />
              </div>
              
              <div>
                <Label htmlFor="destinationPincode">Destination Pincode</Label>
                <Input
                  id="destinationPincode"
                  name="destinationPincode"
                  value={shippingDetails.destinationPincode}
                  onChange={handleInputChange}
                  placeholder="Enter destination pincode"
                  disabled
                />
              </div>

              <div>
                <Label htmlFor="weight">Approximate Weight (kg)</Label>
                <Input
                  id="weight"
                  name="weight"
                  type="number"
                  value={shippingDetails.weight}
                  onChange={handleInputChange}
                  placeholder="Enter weight in kg"
                />
              </div>
              <div>
                <Label htmlFor="price">Price</Label>
                <Input
                  id="price"
                  name="price"
                  type="number"
                  value={shippingDetails.price}
                  onChange={handleInputChange}
                  placeholder="Enter price"
                  disabled
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="length">Length (cm)</Label>
                <Input
                  id="length"
                  name="length"
                  type="number"
                  value={shippingDetails.length}
                  onChange={handleInputChange}
                  placeholder="Enter length in cm"
                />
              </div>

              <div>
                <Label htmlFor="height">Height (cm)</Label>
                <Input
                  id="height"
                  name="height"
                  type="number"
                  value={shippingDetails.height}
                  onChange={handleInputChange}
                  placeholder="Enter height in cm"
                />
              </div>

              <div className='w-full flex flex-col justify-center items-center'>
                <div className='w-full '>
                <Label htmlFor="width">Width (cm)</Label>
                <Input
                  id="width"
                  name="width"
                  type="number"
                  value={shippingDetails.width}
                  onChange={handleInputChange}
                  placeholder="Enter width in cm"
                />
                </div>
                

              </div>
              <div className='w-full flex justify-center items-center ' >
                <button 
                className='bg-orivano-red text-white font-bold text-lg rounded-md px-3 py-2 mt-6 w-full hover:bg-orivano-red/80'
                onClick={handleCreateConsignment}
                disabled={waiting}
                >{waiting ? "Creating..." : "Create Consignment"}</button>
              </div>
             
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CreateConsignment;
