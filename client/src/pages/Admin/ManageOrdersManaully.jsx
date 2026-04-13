import React, { useState, useEffect } from 'react';
import { useAdminApi } from '../../actions/adminApi';
import {  Package,MapPin } from 'lucide-react';
import * as XLSX from "xlsx"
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
import { useToast } from "@/hooks/use-toast"



function ManageOrdersManaully() {
  const { getOrdersByStatus,getOrdersByStatusAndTime,changeOrderStatus } = useAdminApi();
   const [orders, setOrders] = useState([]);
   const [filteredOrders,setFilteredOrders] = useState();
   const [selectedStatus, setSelectedStatus] = useState('Confirmed');
   const [totalAmount,setTotalAmount] = useState();
   const [loading, setLoading] = useState(true);
   const [selectedOrderId, setSelectedOrderId] = useState(null);
   const [packDialogOpen,setPackDialogOpen] = useState(false);
   const [error, setError] = useState(null);
   const [selectedEntity,setSelectedEntity] = useState(null);
   const [selectedEntityValue,setSelectedEntityValue] = useState(null);
   const [packButtonLoading,setPackButtonLoading] = useState(false);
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
       if(selectedStatus == "Confirmed"){
        const data = await getOrdersByStatusAndTime(selectedStatus);
        setOrders(data);
        setFilteredOrders(data);
        setError(null);
       }else{
        const data = await getOrdersByStatus(selectedStatus);
        setOrders(data);
        setFilteredOrders(data);
        setError(null);
       }

     } catch (err) {
       setError(err.message);
     } finally {
       setLoading(false);
     }
   };
   
   const removePackedOrderFromList = (orderId) =>{
      setFilteredOrders(prevOrders => prevOrders.filter(order => order.orderId !== orderId));

   }
   
 
   const handlePacked=()=>{
      try{
        setPackButtonLoading(true);
        changeOrderStatus(selectedOrderId,"Packed");
        removePackedOrderFromList(selectedOrderId);
        setPackDialogOpen(false);
      }catch(err){
        console.log(err);
      }finally{
        setPackButtonLoading(false);
      }
   }

   function formatDateToDDMMYYYY(date) {
      const day = String(date.getDate()).padStart(2, '0');       // 01 → 09
      const month = String(date.getMonth() + 1).padStart(2, '0'); // 0-based months
      const year = date.getFullYear();

      return `${day}/${month}/${year}`;
    }
  

   //function to create a object of needed data for the excel sheet and make a Execl sheet with that object
   const handleExcelSheetDownload = async() => {

    
    try{
      //get the orders which is paid and take its count to set the "client_order_no" is arithematic natural order (1,2,3...)
      const packedOrders = await getOrdersByStatus("Packed");
      let packedOrdersCount = packedOrders.length;

      let orderObj = [];

      //get tomorrow's date
      let now = new Date();
      let tomorrow = new Date(now);
      tomorrow.setDate(now.getDate()+1);

      for(let i = 0;i < orders.length;i++){
        const address = orders[i].addressId;
        const fullAddress = [
          address?.houseNo,
          address?.roadName,
          address?.landmark,
          address?.city,
          address?.state,
          address?.pincode
        ].filter(Boolean).join(", ");  

        //increment the Si number for the next order row
        packedOrdersCount++;

        orderObj.push({
          product_description: "FOOD ITEMS",
          client_order_no: "ORIVANO_"+packedOrdersCount,
          eway_bill_no: " ",
          invoice_value: orders[i].totalAmount,
          invoice_no: 1,
          hsn_code: "",
          consignee_company: "",
          consignee: orders[i].name,
          consignee_phone: orders[i].phone,
          consignee_email: orders[i].email,
          consignee_address: fullAddress,
          origin_pincode: 695302,
          destination_pincode: orders[i].pincode,
          payment_mode: "Prepaid",
          weight: 0.5,
          quantity: 1,
          length: 0,
          height: 0,
          width: 0,
          weight: 0.5,
          pickup_date: formatDateToDDMMYYYY(tomorrow),
          shipper_email: "Shefeerchz@gmail.com",
          shipper_name: "Orivano food products",
          shipper_mobile: 9746981171,
        });

      }

      const worksheet = XLSX.utils.json_to_sheet(orderObj);

      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(workbook, worksheet, "Orivano-Orders");

      XLSX.writeFile(workbook, `Orivano_Bill_${packedOrdersCount}.xlsx`, { compression: true });


    }catch(err){
      console.log(err);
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
       <div className=" bg-white rounded-xl p-6 shadow-sm flex justify-between items-center">
         <div className="flex items-center gap-3">
           {
             selectedStatus === "Confirmed" ?
            <Package className="w-8 h-8 text-orivano-red" />:
            <Package className="w-8 h-8 text-green-500" />
 
 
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
         
         </div>
       </div>
      {
        (selectedStatus === "Confirmed" || selectedStatus === "Packed" )&&
         <div className='p-4'>
           <p className="text-gray-400">Note: Confirmed orders listed here were booked before 12 PM today. Orders placed after 12 PM will be updated tomorrow.</p>
       </div>
      }
      {
        console.log(selectedStatus)
      }
      
 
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
           onClick={() => setSelectedStatus('Packed')}
           className={`flex-1 py-4 px-6 rounded-xl font-semibold text-lg transition-all ${
             selectedStatus === 'Packed'
               ? 'bg-green-500 text-white'
               : 'bg-white text-gray-700 hover:bg-gray-50'
           }`}
         >
           Packed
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
                 </div>
 
               {selectedStatus === 'Confirmed' ? (
                <>
               
                 
                  <Dialog open={packDialogOpen} onOpenChange={setPackDialogOpen}>
                    <DialogTrigger asChild>
                      <button
                        onClick={()=>{setSelectedOrderId(order.orderId)}}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 font-semibold text-white rounded-lg hover:bg-green-400 transition-colors"
                      >
                        <Package size={20} />
                        Packed
                      </button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Packed the order?</DialogTitle>
                        <DialogDescription>Before confirming make sure you have packed the order</DialogDescription>
                        
                      </DialogHeader>
                      <DialogFooter className="sm:justify-start">
                        <DialogClose asChild>
                          <Button 
                            type="button" variant="secondary">
                            Close
                          </Button>
                        </DialogClose>
                          {
                            packButtonLoading ? 
                            <Button type="button"
                            disabled
                            variant="secondary" className='bg-gray-500 text-white font-bold cursor-not-allowed hover:bg-gray-600'>
                            Waiting...
                          </Button>
                          :
                          <Button type="button"
                            onClick={()=>{handlePacked()}}
                            variant="secondary" className='bg-green-500 text-white font-bold hover:bg-green-600'>
                            Confirm
                          </Button>
                          }
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                 </>
                 
               ) : (
                 < >
                 </>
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
       {/* search section */}
       <div className='w-full grid grid-cols-4 gap-5 sticky bottom-5'>
        <div className='sticky h-32 col-span-3 backdrop-blur-md bg-gray-100/25 shadow-lg rounded-3xl bottom-5  '>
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
        {
          selectedStatus === "Confirmed" &&
            <div className='col-span-1 h-23 h-32 backdrop-blur-md bg-gray-100/25 shadow-lg rounded-3xl '>
              <div className='flex flex-col px-6 justify-center items-center h-full '>
                <h4 className='font-semibold'>Orders excelsheet:</h4>
                <Button 
                onClick={handleExcelSheetDownload}
                className="bg-green-600 hover:bg-green-800 shadow-x text-md font-bold"
                >Download</Button>
                
              </div>
          </div>
        }

       </div>
     </div>
   );
 }
 
export default ManageOrdersManaully