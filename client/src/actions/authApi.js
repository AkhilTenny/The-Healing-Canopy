import axios from "axios";


export const useAuthApi = () => {

  const sentOtp = async (phoneNo)=>{
    
    try{
      const response = await axios.post(
        `/api/auth/sent-otp`,
        {
          phoneNo:phoneNo
        }
      );

      return response.data;

    }catch(err){
      throw new Error(err.response?.data?.message || "Something Went Wrong");
    }

  }

  const verifyOtp = async (otp,phoneNo,orderId)=>{
    
    try{
      const response = await axios.post(
        `/api/auth/verify-otp`,
        {
          phoneNo:phoneNo,
          otp:otp,
          orderId:orderId
        }
      );
      
      return response.data;

    }catch(err){
      throw new Error(err.response?.data?.message || "Invalid OTP");
    }

  }


  return{
    sentOtp ,
    verifyOtp
  }
}