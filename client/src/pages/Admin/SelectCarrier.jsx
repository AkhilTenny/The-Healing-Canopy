import React, { useState,useEffect, } from 'react';
import { useParams,useNavigate } from 'react-router-dom';
import { Truck, Package, IndianRupee, Scale, Info, User, Phone, Mail, MapPin, Clock, FileText, Store } from 'lucide-react';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminApi } from '../../actions/adminApi';
import { useShipflick } from '../../actions/shipflick';
import { useToast } from "@/hooks/use-toast"

function SelectCarrier() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { getOrdersByStatus } = useAdminApi();
  const { getMethodShipFlick,createOrder } = useShipflick();
  const [selectedCarrier,setSelectedCarrier] = useState(null);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [apiLoading,setApiLoading] = useState(false);
  const [error, setError] = useState(null);
  const [consignmentData, setConsignmentData] = useState(null);
  const [formDataValid, setFormDataValid] = useState(false);
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    contactPersonName: 'Adil muhammed',
    mobileNumber: '97787 91636',
    emailid: 'Orivanofoods@gmail.com',
    fullAddress: '420C , firdouse, cherukayalkara, murukkumpuzha p.o, kaniyapuram',
    addressNickname: 'Orivano Foods',
    gstinNumber: '32AAJFO6190N1ZS',
    openAt: '',
    originPincode: '695301',
    closeAt: '',
    invoiceNo: '12345',
    sellerName: 'ORIVANO FOOD PRODUCTS',
    sellerMobile: '9746981171',
    sellerEmail: 'Orivanofoods@gmail.com',
    sellerGstin: '32AAJFO6190N1ZS',
    pickupDate: ''
  });

  // This would come from your API response


//fetch order details
  useEffect(() => {
    fetchOrderDetails();
  }, []);



  //check is formData is valid
  useEffect(() => {
    if (formData.contactPersonName && formData.mobileNumber && formData.emailid && formData.fullAddress && formData.addressNickname && formData.openAt && formData.closeAt && formData.gstinNumber && formData.invoiceNo && formData.sellerName && formData.sellerMobile && formData.sellerEmail && formData.sellerGstin && formData.pickupDate) {
      setFormDataValid(true);
    } else {
      setFormDataValid(false);
    }
  }, [formData]);

  const handleSubmit = async () => {
    formData.originPincode = consignmentData?.destinationPincode?.split('/').pop();
    try{
      setApiLoading(true);
      const response = await createOrder(formData,selectedCarrier,order);
      console.log(response);
      toast({
        title:"Career Created Successfully",
        description:"Order has been created successfully",
        variant:"success"
      })
      setTimeout(() => {
        navigate('/admin/manage-orders');  
      }, 2000);
    }catch(err){
      console.log(err);
      toast({
        title:"Error",
        description:"ShipFlick is not responding. please try another carrier or try again later",
        variant:"destructive"
      })
    }finally{
      setApiLoading(false);
    }


  }

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const orders = await getOrdersByStatus('Confirmed');
      const foundOrder = orders.find(order => order.orderId === orderId);
      const response = await getMethodShipFlick(foundOrder.consignmentId);
      setConsignmentData(response);      
      if (foundOrder) {
        setOrder(foundOrder);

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
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if(loading){
    return (
      <div className="flex flex-col justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-orivano-red">
          
        </div>
        <p className="text-orivano-red text-2xl mt-4 font-fredoka">Waiting for consignment details...</p>
      </div>
    );
  }

  if(error){
    return (
      <div className="flex flex-col justify-center items-center h-screen">
        <p className="text-orivano-red text-2xl mt-4 font-fredoka">Error: {error}</p>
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
              <Truck className="w-8 h-8 text-orivano-red" />
              <h1 className="text-3xl font-fredoka text-gray-900">Select Carrier</h1>
            </div>
            <div className="text-sm text-gray-500">
              Consignment ID: {consignmentData?.["@id"]?.split('/').pop()}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Consignment Details */}
        <div className="mb-8 bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <Package className="w-8 h-8 text-orivano-red" />
            <h2 className="text-2xl font-fredoka text-gray-800">Consignment Details</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Package Details</h3>
              <p>Weight: {consignmentData?.approximateWeight} kg</p>
              <p>Dimensions: {consignmentData?.items[0]?.length}x{consignmentData?.items[0]?.height}x{consignmentData?.items[0]?.width} cm</p>
              <p>Items: {consignmentData?.items[0]?.quantity}</p>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Route Details</h3>
              <p>From: {consignmentData?.originPincode?.split('/').pop()}</p>
              <p>To: {consignmentData?.destinationPincode?.split('/').pop()}</p>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Value Details</h3>
              <p>Invoice Value: ₹{consignmentData?.invoiceValue}</p>
            </div>
          </div>
        </div>

        {/* Carrier Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {consignmentData?.rates?.map((rate, index) => (
            <Card key={index} className={`${selectedCarrier === rate?.carrier?.id ? 'border-orivano-red bg-red-100 flex flex-col justify-between align-top' : ' flex flex-col justify-between align-top'}`}>
              <div>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{rate.carrier.name}</span>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger>
                        <Info className="w-4 h-4 text-gray-400" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Max Weight: {rate["Maximum Weight Allowed"]} kg</p>
                        {rate["Maximum Weight Per Box"] > 0 && (
                          <p>Max Weight Per Box: {rate["Maximum Weight Per Box"]} kg</p>
                        )}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </CardTitle>
                <CardDescription>
                  <div className="flex items-center gap-2 text-orivano-red">
                    <IndianRupee className="w-4 h-4" />
                    <span className="text-xl font-bold">{rate.totalCharge}</span>
                  </div>
                </CardDescription>
              </CardHeader>
              <CardContent >
                <div className={`${selectedCarrier === rate.carrier.id ? 'space-y-2 bg-white p-4 rounded-lg h-full' : 'space-y-2 p-4 bg-gray-100 rounded-lg h-full'}`}>
                  <div className="flex border-b border-gray-300 pb-2 justify-around text-sm">
                    <span className="text-gray-500">Charged Weight:</span>
                    <span>{rate.chargedWeight.weight} {rate.chargedWeight.unit}</span>
                  </div>
                  {Object.entries(rate.overheads).map(([key, value]) => (
                    value > 0 && (
                      <div key={key} className="flex justify-between text-sm">
                        <span className="text-gray-500">{key}:</span>
                        <span>₹{value}</span>
                      </div>
                    )
                  ))}

                  
                  {Object.entries(rate.additional).map(([key, value]) => (
                    value > 0 && (
                      <div key={key} className="flex justify-between text-sm">
                        <span className="text-gray-500">{key}:</span>
                        <span>₹{value}</span>
                      </div>
                    )
                  ))}
                </div>
              </CardContent>
              </div>
              <CardFooter className='flex justify-center'>
                <Button 
                  className="w-full"
                  variant={selectedCarrier === rate.carrier.id ? "default" : "outline"}
                  onClick={() => setSelectedCarrier(rate.carrier.id)}
                >
                  {selectedCarrier === rate.carrier.id ? "Selected" : "Select Carrier"}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* Additional Details Form - Only show when carrier is selected */}
        {selectedCarrier && (
          <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <Clock className="w-8 h-8 text-orivano-red" />
              <h2 className="text-2xl font-fredoka text-gray-800">Set Pickup Timing</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Open At */}
              <div className="space-y-2">
                <Label htmlFor="openAt">Open At</Label>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <Input
                    id="openAt"
                    name="openAt"
                    type="datetime-local"
                    value={formData.openAt}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              {/* Close At */}
              <div className="space-y-2">
                <Label htmlFor="closeAt">Close At</Label>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <Input
                    id="closeAt"
                    name="closeAt"
                    type="datetime-local"
                    value={formData.closeAt}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              {/* Pickup Date */}
              <div className="space-y-2">
                <Label htmlFor="pickupDate">Pickup Date</Label>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <Input
                    id="pickupDate"
                    name="pickupDate"
                    type="datetime-local"
                    value={formData.pickupDate}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="mt-8 flex justify-end">
              <Button 
                disabled={!formDataValid || apiLoading}  
                className={`bg-orivano-red text-xl font-bold hover:bg-orivano-red/90 ${
                  formDataValid && !loading ? 'opacity-100 cursor-pointer' : 'opacity-50 cursor-not-allowed'
                }`}
                onClick={handleSubmit}
              >
                {apiLoading ? "Submitting..." : 'Submit Order'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SelectCarrier;
