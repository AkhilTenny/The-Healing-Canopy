import axios from "axios";

import api from "./axiosConfig"

export const useAuthApi = () => {

  const sentOtp = async (phoneNo) => {

    try {
      const response = await api.post(
        `/api/auth/sent-otp`,
        {
          phoneNo: phoneNo
        }
      );

      return response.data;

    } catch (err) {
      throw new Error(err.response?.data?.message || "Something Went Wrong");
    }

  }

  const verifyOtp = async (otp, phoneNo, orderId) => {

    try {
      const response = await api.post(
        `/api/auth/verify-otp`,
        {
          phoneNo: phoneNo,
          otp: otp,
          orderId: orderId
        }
      );

      return response.data;

    } catch (err) {
      throw new Error(err.response?.data?.message || "Invalid OTP");
    }

  }


  return {
    sentOtp,
    verifyOtp
  }
}