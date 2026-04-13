import axios, { AxiosHeaders } from "axios";
import { useAdminToken } from "../context/TokenContext";
import { useAdminApi } from "./adminApi";

const SHIPFLICK_BASE_URL = "https://www.shipflick.io"





export const useShipflick = () => { 
    const { shipFlickToken, shipFlickRefreshToken } = useAdminToken();
    const { adminToken } = useAdminToken();
    const { sentOrderConfirmationEmail } = useAdminApi();

    const adminHeaders = {
        'Authorization': `Bearer ${adminToken}`
    }

    const shipFlickHeaders = {
        'Authorization': `Bearer ${shipFlickToken}`
    }

    const shipFlickLogin = async (email, password) => {
        console.log(email,password);
        try{
            const response = await axios.post(`${SHIPFLICK_BASE_URL}/api/token/auth`, {
                "email": email,
                "password": password
              });
            return response.data;
        }catch(err){
            console.log(err);
            throw new Error(err.response?.data?.message || 'Failed to login with ShipFlick');
        }
    };

    const refreshShipFlickToken = async () => {
        try{
            const response = await axios.post(`${SHIPFLICK_BASE_URL}/api/token/refresh`, {
                "refresh_token": shipFlickRefreshToken
            });
            console.log("refreshToken response",response.data);
            return response.data;
        }catch(err){
            throw new Error(err.response?.data?.message || 'Failed to refresh ShipFlick token');
        }
    };

    const createConsignment = async (shippingDetails) => {

        try{
            const response = await axios.post(`${SHIPFLICK_BASE_URL}/api/consignments`,{
                "originPincode": shippingDetails.originPincode,
                "destinationPincode": shippingDetails.destinationPincode,
                "paymentMode": "Prepaid",
                "approximateWeight": shippingDetails.weight,
                "invoiceValue": shippingDetails.price,
                "items": [
                  {
                    "quantity": 1,
                    "length": shippingDetails.length,
                    "height": shippingDetails.height,
                    "width": shippingDetails.width,
                    "weight": shippingDetails.weight
                  }
                ],
                "isFragile": false,
                "insuranceRequired": false,
                "noOfItems": 1,
                "appointmentDelivery": false
            },{headers:shipFlickHeaders});



            return response.data;
        }catch(err){
            throw new Error(err.response?.data?.message || 'Failed to create consignment');
        }
    }

    const createOrder = async (formData,careerId,order) => {
        const orderDetails = {
            ...order,
            ...formData,
            carrierId: careerId
        }
        
        const fullAddress = orderDetails.addressId.houseNo + " " + orderDetails.addressId.roadName + " near " + orderDetails.addressId.landmark + " " + orderDetails.addressId.city + " " + orderDetails.addressId.state + " " + orderDetails.addressId.pincode;
        const objectToSend = {
            "productDescription": "food items",
            "clientReferenceId": "OrivanoFoods"+orderDetails.orderNo,
            "pickupPoint": {
              "contactPerson": orderDetails.contactPersonName,
              "mobileNumber": orderDetails.mobileNumber,
              "email": orderDetails.emailid,
              "fullAddress": orderDetails.fullAddress,
              "addressNickname": orderDetails.addressNickname,
              "warehouseOpensAt": orderDetails.openAt,
              "warehouseClosesAt": orderDetails.closeAt,
              "pincode": orderDetails.originPincode
            },
            "invoiceNo": "OrivanoFoods"+orderDetails.orderNo,
            "shipperGSTN": orderDetails.gstinNumber,
            "consignment": orderDetails.consignmentId,
            "carrier": orderDetails.carrierId,
            "consignee": {
              "name": orderDetails.addressId.fullName,
              "company": orderDetails.addressId.fullName,
              "phoneNumber": orderDetails.phone,
              "email": orderDetails.email,
              "fullAddress": fullAddress,
              "pincode": orderDetails.addressId.pincode
            },
            "sellerName": orderDetails.sellerName,
            "sellerMobile": orderDetails.sellerMobile,
            "sellerEmail": orderDetails.sellerEmail,
            "pickupDate": orderDetails.pickupDate
          };
        try{
            console.log(objectToSend);
            const response = await axios.post(`${SHIPFLICK_BASE_URL}/api/orders`,objectToSend,{headers:shipFlickHeaders});
            
            const itemsToUpdate  = {
                status: "Ordered",
                trackingId: response.data.trackingInformation[0]['@id'],
                awbNumber: response.data.awbNumber
            }
            await updateOrder(itemsToUpdate,orderDetails.orderId);

            try{
                sentOrderConfirmationEmail(orderDetails.orderId);

            }catch(err){
                console.log(err.message);
            }         
            
            return response.data;
        }catch(err){
            console.log(err)
            throw new Error(err.response?.data || 'Failed to create order');
        }

    }



    const updateOrder = async (itemToUpdate,orderId) => {
        try{
            const response = await axios.put(`/api/admin/orders/${orderId}`,
                itemToUpdate,
                {headers:adminHeaders}
            );
            return response.data;
        }catch(err){
            throw new Error(err.response?.data?.message || 'Failed to update order');
        }
    }
    const getMethodShipFlick = async (route) => {
        console.log(route);
        try{
            const response = await axios.get(`${SHIPFLICK_BASE_URL}${route}`,{headers:shipFlickHeaders});
            return response.data;
        }catch(err){
            throw new Error(err.response?.data?.message || 'Failed to get method shipFlick');
        }
    }

    return{
        shipFlickLogin,
        refreshShipFlickToken,
        createConsignment,
        updateOrder,
        getMethodShipFlick,
        createOrder
    }
    
}