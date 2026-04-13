import React, { useState, useEffect } from 'react';
import { useAdminApi } from '../../actions/adminApi';
import { Truck, Package,MapPin } from 'lucide-react';
import { useAdminToken } from '../../context/TokenContext';
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { Input } from "@/components/ui/input"
import { useNavigate } from 'react-router-dom';
import { useShipflick } from '../../actions/shipflick';
import { useToast } from "@/hooks/use-toast"


function ManageOrders() {
  const { getOrdersByStatus } = useAdminApi();
  const { shipFlickLogin,refreshShipFlickToken,getMethodShipFlick } = useShipflick();
  const { setShipFlickToken,setShipFlickRefreshToken,shipFlickRefreshToken } = useAdminToken();
  const [orders, setOrders] = useState([]);
  const [filteredOrders,setFilteredOrders] = useState();
  const [selectedStatus, setSelectedStatus] = useState('Confirmed');
  const [totalAmount,setTotalAmount] = useState();
  const [loading, setLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedEntity,setSelectedEntity] = useState(null);
  const [selectedEntityValue,setSelectedEntityValue] = useState(null);
  const [tokenButtonLoading, setTokenButtonLoading] = useState(false);
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [loginDialogOpen, setLoginDialogOpen] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const [trackingOrder,setTrackingOrder] = useState({
    "@id": "",
    "status": "",
    "remarks": ""
    
  });


  useEffect(() => {
    fetchOrders();
  }, [selectedStatus]);

  useEffect(()=>{
    findTotalAmount();
  },[orders])

  const searchOrders = () => { 

    if(!selectedEntity && !selectedEntityValue ){
      console.log("plese enter something")
    }else{
      const filteredOrders = orders.filter(order => order[selectedEntity] == selectedEntityValue.trim());
      console.log(typeof selectedEntity);
      setFilteredOrders(filteredOrders);
    }
  }

  const clearSearchOrders = () => {
    setFilteredOrders(orders)
  }
  
  const findTotalAmount=()=>{
    const totalAmount = orders.reduce((acc,order)=>{
      const price = order.totalAmount;
      return acc + price
    },0);
    setTotalAmount(totalAmount);
  }

  const fetchOrders = async () => {
  
    try {
      setLoading(true);
      const data = await getOrdersByStatus(selectedStatus);
      setOrders(data);
      setFilteredOrders(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  

  const handleShipFlick = async (orderId) => {
    navigate(`create-consignment/${orderId}`);
  };

  const handleLogIn = async () => {
    try{
      setIsLoading(true);
      const response = await shipFlickLogin(email,password);
      setShipFlickToken(response.token);
      setShipFlickRefreshToken(response.refresh_token);
      localStorage.setItem('shipFlickToken', response.token);
      localStorage.setItem('shipFlickRefreshToken', response.refresh_token);
      setLoginDialogOpen(false);
    }catch(err){
      console.log(err);
    }finally{
      setIsLoading(false);
    }
  };

  const handleTrackOrder = async (trackingId) => {
    try{
      const response = await getMethodShipFlick(trackingId);
      setTrackingOrder(response);
    }catch(err){
      setError(err.message);
    }
  };

  const refreshToken = async () => {
    try{
      setTokenButtonLoading(true);
      const response = await refreshShipFlickToken();
      setShipFlickToken(response.token);
      setShipFlickRefreshToken(response.refresh_token);
      localStorage.setItem('shipFlickToken', response.token);
      localStorage.setItem('shipFlickRefreshToken', response.refresh_token);
      console.log("refreshToken after",shipFlickRefreshToken);
      toast({
        title: "Success",
        description: "Token refreshed successfully",
        variant: "success",
      })
      setError(null);
    }
    catch(err){
      setError(err.message);
    }finally{
      setTokenButtonLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="text-center">
          <div className="text-2xl font-fredoka text-orivano-red">Loading orders...</div>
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
    <div className=" static min-h-screen bg-gray-50 p-8">
      {/* Order Count */}
      <div className="mb-8 bg-white rounded-xl p-6 shadow-sm flex justify-between items-center">
        <div className="flex items-center gap-3">
          {
            selectedStatus === "Confirmed" ?
           <Package className="w-8 h-8 text-orivano-red" />:
           <Package className="w-8 h-8 text-blue-500" />


          }
          {
          }
          <div>
            <h2 className="text-2xl font-fredoka text-gray-800">
              {filteredOrders.length} {selectedStatus} Orders
            </h2>
            <p className="text-gray-600">Manage your {selectedStatus.toLowerCase()} orders here</p>
          </div>
        </div>
        <div>
          <h2 className='text-xl font-normal text-gray-900' >Total:&#8377; {totalAmount}</h2>
        </div>
        <div>
        <Dialog open={loginDialogOpen}>
          <DialogTrigger asChild>
            {
              shipFlickRefreshToken ? 
              <Button disabled={tokenButtonLoading} variant="outline" onClick={() => refreshToken()} >
                {tokenButtonLoading ? "Refreshing..." : "Refresh Token"}
              </Button> 
              : 
              <Button variant="outline" onClick={() => setLoginDialogOpen(true)}>LogIn</Button>
            }
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>LogIn with ShipFlick</DialogTitle>
              <DialogDescription>
                LogIn with ShipFlick to view place orders.
              </DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-2">
              <div className="grid flex-1 gap-2">
                <h1 className='text-lg font-semibold'>Email</h1>
                <Input
                  id="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <h1 className='text-lg font-semibold mt-2'>Password</h1>
                <Input
                  id="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter className="sm:justify-start">
              <DialogClose asChild>
                <Button type="button" variant="secondary">
                  Close
                </Button>
              </DialogClose>
                {
                  isLoading ? 
                  <Button type="button"
                  onClick={handleLogIn}
                  disabled
                 variant="secondary" className='bg-gray-500 text-white font-bold cursor-not-allowed hover:bg-gray-600'>
                  Waiting...
                </Button>
                :
                <Button type="button"
                  onClick={handleLogIn}
                 variant="secondary" className='bg-green-500 text-white font-bold hover:bg-green-600'>
                  LogIn
                </Button>
                }
            </DialogFooter>
          </DialogContent>
       </Dialog>
        </div>
      </div>

      {/* Status Selection Buttons */}
      <div className="mb-8 flex gap-4">
        <button
          onClick={() => setSelectedStatus('Confirmed')}
          className={`flex-1 py-4 px-6 rounded-xl font-semibold text-lg transition-all ${
            selectedStatus === 'Confirmed'
              ? 'bg-red-500 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Confirmed Orders
        </button>
        <button
          onClick={() => setSelectedStatus('Ordered')}
          className={`flex-1 py-4 px-6 rounded-xl font-semibold text-lg transition-all ${
            selectedStatus === 'Ordered'
              ? 'bg-blue-500 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Ordered
        </button>
      </div>

      {/* Orders List */}
      <div className="space-y-6">
        {filteredOrders.map((order) => (
          <div key={order.orderId} className={`bg-white rounded-xl p-6 shadow-lg ${selectedStatus === "Confirmed" ? "bg-red-200" : "bg-blue-200"}`}>
            <div className="flex justify-between items-start">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold">Order #{order.orderId}</h3>
                  <p className="text-gray-600">Date: {new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Customer Details</h4>
                  <p>Name: {order.name}</p>
                  <p>Email: {order.email}</p>
                  <p>Phone: {order.phone}</p>
                </div>

                <div>
                  {/* order details section */}
                  {(order.coupon || order.shippingCharges > 10) &&
                  (
                    <div className='bg-red-400 rounded-lg p-4 text-white'>
                      <h4 className="font-semibold mb-2">Order Details</h4>
                      <div className="space-y-2">
                          {order.coupon &&
                            <div className='flex justify-between w-full'>
                              <span>Coupon Used:</span>
                              <span>{order.coupon}</span>
                            </div>
                          }{order.shippingCharges > 10 &&
                            <div className='flex justify-between w-full'>
                             <span>Delivery Cost:</span>
                             <span>&#8377;{order.shippingCharges}</span>
                          </div>

                          }
                      </div>
                    </div>
                  )
                  }
                </div>

                <div>
                  <h4 className="font-semibold mb-2">Order Items</h4>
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
              <div>
                  <h4 className="font-semibold mb-2">Delivery Address</h4>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p>{order.addressId?.houseNo}, {order.addressId?.roadName}</p>
                    <p>{order.addressId?.landmark}</p>
                    <p>{order.addressId?.city}, {order.addressId?.state}</p>
                    <p>Pincode: {order.pincode}</p>
                  </div>
                  { selectedStatus == "Ordered" &&
                    <div className='my-4 text-center' >
                      <p>Awb Number: {order.awbNumber}</p>
                    </div>
                  }
                </div>

              {selectedStatus === 'Confirmed' ? (
                <button
                  onClick={() => handleShipFlick(order.orderId)}
                  className="flex items-center gap-2 px-4 py-2 bg-orivano-red font-semibold text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Truck size={20} />
                  Ship with ShipFlick
                </button>
              ) : (
                <Dialog >
          <DialogTrigger asChild>
            <Button 
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 
            font-semibold text-white rounded-lg hover:bg-blue-700 
            transition-colors"
            onClick={() => handleTrackOrder(order.trackingId)}
            >
              <MapPin size={20} />
              Track Order
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Tracking Id: <span className='text-orivano-red'>{trackingOrder["@id"]}</span></DialogTitle>
            </DialogHeader>
            <div className="flex items-center gap-2">
              <div>
                <h1>Status: <span className='text-orivano-red'>{trackingOrder.status}</span></h1>
                <h1>Remarks: <span className='text-orivano-red'>{trackingOrder.remarks}</span></h1>
              </div>
            </div>
            <DialogFooter className="sm:justify-start">
                
                
            </DialogFooter>
          </DialogContent>
       </Dialog>
              )}
            </div>
          </div>
        ))}

        {orders.length === 0 && (
          <div className="text-center py-12">
            <p className="text-2xl font-fredoka text-gray-600">No {selectedStatus.toLowerCase()} orders found</p>
          </div>
        )}
        {
          filteredOrders.length === 0 && orders.length != 0  &&(
          <div className="text-center py-12">
            <p className="text-2xl font-fredoka text-gray-600">No results found while searching</p>
          </div>
          )
        }
      </div>
      <div className='sticky w-full h-32 backdrop-blur-md bg-gray-100/25 shadow-lg rounded-3xl bottom-5  '>
        <div className='flex px-6 justify-center items-center h-full'>
          <div className='flex flex-row gap-2 justify-around w-full'>
            <div>
              <h4 className="font-semibold">
                Entity to search:
              </h4>
                <Select onValueChange={(value)=>{setSelectedEntity(value)}}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Select a Entity" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Entity</SelectLabel>
                          <SelectItem value="orderId">Order Id</SelectItem>
                          <SelectItem value="phone">Phone Number</SelectItem>
                          <SelectItem value="email">Email Address</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                  </Select>            
              </div>
            <div>
               <h4 className="font-semibold">
                Value to search:
              </h4>
              <Input 
                onChange={
                  (e)=>{
                    setSelectedEntityValue(e.target.value)
                  }
                }
                type="text" placeholder="Enter Value" />
            </div>  
            <div className='flex items-center gap-2'> 
              <Button className="bg-teal-500 hover:bg-teal-600 shadow-xl text-md font-bold"
                onClick={searchOrders}
              >Search</Button>
              <Button className="bg-orange-600 hover:bg-red-600 shadow-x text-md font-bold"
                onClick={clearSearchOrders}
              >Clear</Button>
            </div>  
          </div>
          
        </div>        
      </div>
    </div>
  );
}

export default ManageOrders;
